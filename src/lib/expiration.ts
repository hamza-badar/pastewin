import type { ExpirationOption } from "./types";
import { DEFAULT_EXPIRATION } from "./types";

const MS: Record<Exclude<ExpirationOption, "burn">, number> = {
  "10m": 10 * 60 * 1000,
  "1h": 60 * 60 * 1000,
  "1d": 24 * 60 * 60 * 1000,
  "1w": 7 * 24 * 60 * 60 * 1000,
};

export function resolveExpiration(option?: ExpirationOption | null): {
  burnAfterRead: boolean;
  expiresAt: Date | null;
} {
  const value = option ?? DEFAULT_EXPIRATION;

  if (value === "burn") {
    return { burnAfterRead: true, expiresAt: null };
  }

  if (!(value in MS)) {
    const fallback = MS[DEFAULT_EXPIRATION as Exclude<ExpirationOption, "burn">];
    return {
      burnAfterRead: false,
      expiresAt: new Date(Date.now() + fallback),
    };
  }

  return {
    burnAfterRead: false,
    expiresAt: new Date(Date.now() + MS[value as Exclude<ExpirationOption, "burn">]),
  };
}

type TimestampLike = Date | { toDate: () => Date };

function toDate(value: TimestampLike): Date {
  if (typeof (value as { toDate?: () => Date }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate();
  }
  return new Date(value as Date);
}

export function isExpired(
  expiresAt: TimestampLike | null | undefined,
  now = new Date()
): boolean {
  if (!expiresAt) return false;
  return toDate(expiresAt).getTime() <= now.getTime();
}

export function toIso(value: TimestampLike | null | undefined): string | null {
  if (!value) return null;
  return toDate(value).toISOString();
}
