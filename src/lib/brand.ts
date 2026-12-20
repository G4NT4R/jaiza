/**
 * Brand palette + contrast helpers. Pure functions, safe in client bundles.
 * Values mirror replica/design/tokens.json (17 pairs, 0 failing WCAG AA).
 */

export type BrandPreset = { name: string; hex: string };

/** Card background presets. Every one passes 4.5:1 with white text. */
export const BRAND_PRESETS: BrandPreset[] = [
  { name: "Menthe zellige", hex: "#0D5C4B" },
  { name: "Aubergine", hex: "#5B2A56" },
  { name: "Bleu nuit", hex: "#1E3A5F" },
  { name: "Brique", hex: "#7A2E2E" },
  { name: "Ardoise", hex: "#2F4858" },
];

export const DEFAULT_BRAND_COLOR = "#0D5C4B";

function hexToRgb(hex: string): [number, number, number] | null {
  let h = hex.trim().replace("#", "");
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function luminance(hex: string): number | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number | null {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === null || lb === null) return null;
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export function isHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

/** Card colours carry white text, so they must reach 4.5:1 on white. */
export function isValidBrandColor(hex: string): boolean {
  if (!isHexColor(hex)) return false;
  const ratio = contrastRatio(hex, "#FFFFFF");
  return ratio !== null && ratio >= 4.5;
}

export function normalizeHex(hex: string): string {
  return hex.trim().toUpperCase();
}

/** Slightly darker shade used for the card gradient / pressed states. */
export function shadeHex(hex: string, factor = 0.72): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return (
    "#" +
    rgb
      .map((v) => Math.max(0, Math.round(v * factor)).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}
