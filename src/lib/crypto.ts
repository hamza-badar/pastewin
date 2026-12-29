import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const SCRYPT_KEYLEN = 64;
const SCRYPT_OPTS = { N: 16384, r: 8, p: 1 } as const;
const ALPHANUM =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export function generateSalt(): string {
  return randomBytes(16).toString("hex");
}

export function hashPasscode(passcode: string, salt: string): string {
  return scryptSync(passcode, salt, SCRYPT_KEYLEN, SCRYPT_OPTS).toString("hex");
}

export function verifyPasscode(
  passcode: string,
  salt: string,
  expectedHash: string
): boolean {
  try {
    const actual = Buffer.from(hashPasscode(passcode, salt), "hex");
    const expected = Buffer.from(expectedHash, "hex");
    if (actual.length !== expected.length) return false;
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function generatePasscode(length = 4): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHANUM[bytes[i]! % ALPHANUM.length];
  }
  return out;
}
