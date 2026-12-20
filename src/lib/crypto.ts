import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { getEnv } from "./env";

/* ------------------------------------------------------------------ */
/* Tokens, hashes, passwords                                           */
/* ------------------------------------------------------------------ */

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/** SHA-256 hex digest, used to store session, card, and device tokens. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

const SCRYPT_KEYLEN = 64;
const SCRYPT_OPTS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 } as const;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_OPTS);
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [scheme, saltHex, hashHex] = stored.split("$");
    if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
    const salt = Buffer.from(saltHex, "hex");
    const expected = Buffer.from(hashHex, "hex");
    const derived = scryptSync(password, salt, expected.length, SCRYPT_OPTS);
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Client PII protection (loi 09-08 friendly by design)                */
/* ------------------------------------------------------------------ */

const PII_KEY_FALLBACK = "jaiza-development-pii-key-change-me";
const PII_PEPPER_FALLBACK = "jaiza-development-pepper-change-me";

function deriveKey(secret: string): Buffer {
  const trimmed = secret.trim();
  // Accept a raw 32-byte key encoded as base64 or hex; otherwise hash the passphrase.
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) return Buffer.from(trimmed, "hex");
  try {
    const decoded = Buffer.from(trimmed, "base64");
    if (decoded.length === 32) return decoded;
  } catch {
    // fall through
  }
  return createHash("sha256").update(trimmed).digest();
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Deterministic lookup hash. Allows "find my card" without storing plaintext. */
export function hashEmail(email: string): string {
  const pepper = getEnv("PII_HASH_PEPPER", PII_PEPPER_FALLBACK);
  return createHmac("sha256", pepper).update(normalizeEmail(email)).digest("hex");
}

/** AES-256-GCM encryption. Format: v1.<iv>.<tag>.<ciphertext> (base64url). */
export function encryptEmail(email: string): string {
  const key = deriveKey(getEnv("PII_ENCRYPTION_KEY", PII_KEY_FALLBACK));
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(normalizeEmail(email), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return ["v1", iv.toString("base64url"), tag.toString("base64url"), ciphertext.toString("base64url")].join(".");
}

/** Only used where the client themselves asked for their data (e.g. future export). */
export function decryptEmail(payload: string): string | null {
  try {
    const [version, iv, tag, ciphertext] = payload.split(".");
    if (version !== "v1" || !iv || !tag || !ciphertext) return null;
    const key = deriveKey(getEnv("PII_ENCRYPTION_KEY", PII_KEY_FALLBACK));
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    const plain = Buffer.concat([
      decipher.update(Buffer.from(ciphertext, "base64url")),
      decipher.final(),
    ]);
    return plain.toString("utf8");
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Public identifiers                                                   */
/* ------------------------------------------------------------------ */

// No 0/O, 1/I/L to keep counter-side reading unambiguous.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateClientCode(): string {
  let out = "";
  for (let i = 0; i < 6; i++) out += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return `C-${out}`;
}

/** Normalizes user input like "c 7k2 m9q" into "C-7K2M9Q". */
export function normalizeClientCode(input: string): string {
  let raw = input.trim().toUpperCase().replace(/^JAIZA:/, "");
  raw = raw.replace(/^C[\s-]?/, "");
  raw = raw.replace(/[^A-Z0-9]/g, "");
  if (!raw) return "";
  return `C-${raw.slice(0, 6)}`;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);
}
