import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cookies, headers } from "next/headers";
import { ImageResponse } from "next/og";
import { LOCALE_COOKIE, resolveLocale, type Locale } from "@/lib/i18n/config";
import { landing as landingAr } from "@/lib/i18n/messages/ar/landing";
import { landing as landingEn } from "@/lib/i18n/messages/en/landing";
import { landing as landingFr } from "@/lib/i18n/messages/fr/landing";

export const alt = landingFr.og.imageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FONT_SANS = "JaizaOG Sans";
const FONT_DISPLAY = "JaizaOG Display";
const FONT_ARABIC = "JaizaOG Arabic";

const [interRegular, interBold, frauncesSemiBold, cairoSemiBold] = await Promise.all([
  readFile(join(process.cwd(), "assets/fonts/og/Inter-Regular.ttf")),
  readFile(join(process.cwd(), "assets/fonts/og/Inter-Bold.ttf")),
  readFile(join(process.cwd(), "assets/fonts/og/Fraunces-SemiBold.ttf")),
  readFile(join(process.cwd(), "assets/fonts/og/Cairo-SemiBold.ttf")),
]);

const LANDING = {
  fr: landingFr,
  en: landingEn,
  ar: landingAr,
} satisfies Record<Locale, typeof landingFr>;

/** Dynamic Open Graph / Twitter card: follows the active locale cookie and request host. */
export default async function OpengraphImage() {
  const cookieStore = await cookies();
  const locale = resolveLocale(cookieStore.get(LOCALE_COOKIE)?.value);
  const copy = LANDING[locale];
  const requestHeaders = await headers();
  const host = (requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "jaiza-six.vercel.app")
    .split(",")[0]
    .trim();
  const isRtl = locale === "ar";
  const sansFont = isRtl ? FONT_ARABIC : FONT_SANS;
  const displayFont = isRtl ? FONT_ARABIC : FONT_DISPLAY;
  const sansWeight = isRtl ? 600 : 400;
  const boldWeight = isRtl ? 600 : 700;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#0D5C4B",
          color: "#FFFFFF",
          padding: "52px 64px",
          fontFamily: sansFont,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 560,
            height: 560,
            borderRadius: 9999,
            backgroundColor: "rgba(251,247,240,0.06)",
            top: -240,
            ...(isRtl ? { left: -160 } : { right: -160 }),
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 340,
            height: 340,
            borderRadius: 9999,
            backgroundColor: "rgba(232,163,61,0.12)",
            bottom: -190,
            ...(isRtl ? { right: -110 } : { left: -110 }),
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: isRtl ? "row-reverse" : "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 14,
                backgroundColor: "#0A4A3C",
                border: "1px solid rgba(255,255,255,0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ width: 20, height: 20, borderRadius: 9999, backgroundColor: "#E8A33D", display: "flex" }} />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                fontFamily: sansFont,
                fontWeight: boldWeight,
                fontSize: 36,
                letterSpacing: isRtl ? 0 : -1,
              }}
            >
              <span>jaiza</span>
              <span style={{ color: "#E8A33D" }}>.</span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.25)",
              backgroundColor: "rgba(255,255,255,0.1)",
              padding: "10px 20px",
              fontSize: 20,
              fontWeight: sansWeight,
              color: "#FFFFFF",
            }}
          >
            {copy.og.badge}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: isRtl ? "row-reverse" : "row",
            alignItems: "center",
            gap: 44,
            width: "100%",
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: isRtl ? "flex-end" : "flex-start",
              textAlign: isRtl ? "right" : "left",
            }}
          >
            <div
              style={{
                fontFamily: displayFont,
                fontWeight: 600,
                fontSize: 68,
                lineHeight: 1.05,
                letterSpacing: isRtl ? 0 : -2,
                color: "#FFFFFF",
                maxWidth: 640,
              }}
            >
              {copy.og.headline}
            </div>
            <div
              style={{
                marginTop: 22,
                fontFamily: sansFont,
                fontWeight: sansWeight,
                fontSize: 26,
                lineHeight: 1.45,
                color: "rgba(255,255,255,0.82)",
                maxWidth: 620,
              }}
            >
              {copy.og.subline}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: isRtl ? "row-reverse" : "row",
                flexWrap: "wrap",
                gap: 12,
                marginTop: 24,
                justifyContent: isRtl ? "flex-end" : "flex-start",
              }}
            >
              {[copy.hero.bullets[0], copy.hero.bullets[1]].map((bullet) => (
                <div
                  key={bullet}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.2)",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    padding: "10px 18px",
                    fontSize: 20,
                    fontWeight: sansWeight,
                    color: "#FFFFFF",
                  }}
                >
                  {bullet}
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              width: 400,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: isRtl ? "flex-start" : "flex-end",
            }}
          >
            <div
              style={{
                width: 380,
                height: 228,
                borderRadius: 28,
                backgroundColor: "#5B2A56",
                border: "1px solid rgba(255,255,255,0.14)",
                padding: 26,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 190,
                  height: 190,
                  borderRadius: 9999,
                  backgroundColor: "rgba(255,255,255,0.08)",
                  top: -70,
                  right: -60,
                  display: "flex",
                }}
              />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: isRtl ? "flex-end" : "flex-start",
                }}
              >
                <div style={{ fontFamily: sansFont, fontWeight: boldWeight, fontSize: 28 }}>
                  {copy.hero.card.readyMerchant}
                </div>
                <div
                  style={{
                    fontFamily: sansFont,
                    fontWeight: sansWeight,
                    fontSize: 15,
                    color: "rgba(255,255,255,0.75)",
                    marginTop: 4,
                  }}
                >
                  {copy.hero.card.tagline}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "row", gap: 8 }}>
                {Array.from({ length: 8 }, (_, index) => (
                  <div
                    key={index}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 9999,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: index < 5 ? "#E8A33D" : "transparent",
                      border: index < 5 ? "none" : "1.5px dashed rgba(255,255,255,0.4)",
                    }}
                  >
                    {index < 5 ? (
                      <div style={{ width: 10, height: 10, borderRadius: 9999, backgroundColor: "#2A1E08", display: "flex" }} />
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginTop: 16,
                ...(isRtl ? { marginLeft: 16 } : { marginRight: 16 }),
                backgroundColor: "#FBF7F0",
                color: "#1C1B18",
                borderRadius: 18,
                padding: "10px 18px",
                fontSize: 18,
                fontWeight: boldWeight,
              }}
            >
              <div style={{ width: 12, height: 12, borderRadius: 9999, backgroundColor: "#E8A33D", display: "flex" }} />
              {copy.hero.card.readyLabel}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: isRtl ? "row-reverse" : "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: 18,
            fontSize: 20,
            color: "rgba(255,255,255,0.72)",
          }}
        >
          <span>{host}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 9999,
                  backgroundColor: index < 3 ? "#E8A33D" : "rgba(255,255,255,0.3)",
                  display: "flex",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: FONT_SANS, data: interRegular, style: "normal", weight: 400 },
        { name: FONT_SANS, data: interBold, style: "normal", weight: 700 },
        { name: FONT_DISPLAY, data: frauncesSemiBold, style: "normal", weight: 600 },
        { name: FONT_ARABIC, data: cairoSemiBold, style: "normal", weight: 600 },
      ],
    },
  );
}
