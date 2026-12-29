export type ExpirationOption =
  | "burn"
  | "10m"
  | "1h"
  | "1d"
  | "1w";

export interface PasteDocument {
  content: string;
  title: string | null;
  createdAt: Date | { toDate: () => Date };
  expiresAt: Date | { toDate: () => Date } | null;
  burnAfterRead: boolean;
  readCount: number;
  passcodeHash: string | null;
  passcodeSalt: string | null;
}

export interface CreatePasteRequest {
  content: string;
  title?: string;
  expiration?: ExpirationOption;
  passcode?: string;
}

export interface CreatePasteResponse {
  id: string;
  url: string;
  expiresAt: string | null;
  burnAfterRead: boolean;
  hasPasscode: boolean;
}

export interface PasteMetaResponse {
  id: string;
  title: string | null;
  createdAt: string;
  expiresAt: string | null;
  burnAfterRead: boolean;
  requiresPasscode: boolean;
  content?: string;
  burned?: boolean;
}

export interface UnlockPasteRequest {
  passcode: string;
}

export const EXPIRATION_OPTIONS: {
  value: ExpirationOption;
  label: string;
  description: string;
}[] = [
  {
    value: "burn",
    label: "Burn after read",
    description: "Deleted permanently after the first successful view",
  },
  {
    value: "10m",
    label: "10 minutes",
    description: "Expires ten minutes after creation",
  },
  {
    value: "1h",
    label: "1 hour",
    description: "Expires one hour after creation",
  },
  {
    value: "1d",
    label: "1 day",
    description: "Expires twenty-four hours after creation",
  },
  {
    value: "1w",
    label: "1 week",
    description: "Expires seven days after creation",
  },
];

export const DEFAULT_EXPIRATION: ExpirationOption = "1w";
export const MAX_CONTENT_LENGTH = 100_000;
export const MAX_TITLE_LENGTH = 120;
export const PASSCODE_PATTERN = /^[A-Za-z0-9]{4}$/;
