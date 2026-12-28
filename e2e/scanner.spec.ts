import { expect, test } from "@playwright/test";
import QRCode from "qrcode";
import { loginDemo } from "./helpers";

const SEEDED_CLIENT_CODE = "C-7K2M9Q";

/**
 * Replaces getUserMedia with a canvas stream showing a real card QR code, so the
 * test exercises the full camera path: <video> playback, frame capture, jsQR
 * decoding and the lookup request.
 */
async function installFakeQrCamera(page: import("@playwright/test").Page, payload: string) {
  const qrDataUrl = await QRCode.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 256,
  });
  await page.evaluate(async (qrUrl) => {
    const image = new Image();
    image.src = qrUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext("2d")!;
    const state = window as unknown as { __showQr?: boolean };
    state.__showQr = false;
    const draw = () => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (state.__showQr) ctx.drawImage(image, 192, 112, 256, 256);
    };
    draw();
    const stream = canvas.captureStream(15);
    window.setInterval(draw, 100);
    const media = navigator.mediaDevices ?? ({} as MediaDevices);
    Object.defineProperty(media, "getUserMedia", {
      configurable: true,
      value: async () => stream,
    });
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: media,
    });
  }, qrDataUrl);
}

test.describe("Camera QR scanner", () => {
  test("owner opens the camera, sees the preview and scans a client card QR", async ({ page }) => {
    await loginDemo(page);
    await page.goto("/scan");
    await expect(page.getByRole("heading", { name: "Scanner une carte", level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: "Activer la caméra" })).toBeVisible();

    await installFakeQrCamera(page, `JAIZA:${SEEDED_CLIENT_CODE}`);
    await page.getByRole("button", { name: "Activer la caméra" }).click();

    // The stream is attached to the <video> and actually playing frames.
    const video = page.locator("video");
    await expect(video).toBeVisible();
    await expect
      .poll(() =>
        video.evaluate((el: HTMLVideoElement) => ({
          hasStream: el.srcObject instanceof MediaStream,
          playing: !el.paused && el.readyState >= 2,
          width: el.videoWidth,
        })),
      )
      .toEqual({ hasStream: true, playing: true, width: 640 });

    // Now place the card QR in front of the (fake) camera.
    await page.evaluate(() => {
      (window as unknown as { __showQr?: boolean }).__showQr = true;
    });

    // The QR is decoded, the lookup runs and the client panel opens automatically.
    await expect(page.getByTestId("terminal-code")).toHaveText(SEEDED_CLIENT_CODE, {
      timeout: 20_000,
    });
    await expect(page.getByTestId("terminal-flash")).toContainText(
      `Carte ${SEEDED_CLIENT_CODE} scannée.`,
    );
    await expect(page.getByRole("button", { name: /Ajouter \+1 tampon/ })).toBeVisible();

    // The camera turns itself off after a successful scan.
    await expect(page.getByRole("button", { name: "Activer la caméra" })).toBeVisible();
    await expect(page.locator("video")).toHaveCount(0);
  });

  test("a denied camera permission shows a clear message and keeps manual entry available", async ({
    page,
  }) => {
    await loginDemo(page);
    await page.goto("/scan");
    await page.evaluate(() => {
      const media = navigator.mediaDevices ?? ({} as MediaDevices);
      Object.defineProperty(media, "getUserMedia", {
        configurable: true,
        value: async () => {
          throw new DOMException("Permission denied", "NotAllowedError");
        },
      });
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: media,
      });
    });

    await page.getByRole("button", { name: "Activer la caméra" }).click();
    await expect(page.getByText("Caméra indisponible", { exact: true })).toBeVisible();
    await expect(page.getByText(/L'accès à la caméra a été refusé/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Réessayer avec la caméra" })).toBeVisible();

    await page.locator("#terminal-code").fill(SEEDED_CLIENT_CODE);
    await page.getByRole("button", { name: "Rechercher" }).click();
    await expect(page.getByTestId("terminal-code")).toHaveText(SEEDED_CLIENT_CODE);
  });
});
