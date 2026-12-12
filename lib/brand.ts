/**
 * Single source of truth for branding.
 * Rename the app by changing `name` / `shortName` here.
 */
export const BRAND = {
  name: "GPay",
  shortName: "GPay",
  description: "Simple, secure UPI payments.",
  /** UPI handle used for the user's own UPI ID, e.g. sendhilkumar@okaxis */
  upiHandle: "okaxis",
  /** Prefix used for in-app transaction IDs */
  txnPrefix: "ZOP",
  rewardsName: "UPI Pay Rewards",
  UPILabel: "UPI – no real money",
  primaryColor: "#1A73E8",
  successColor: "#1E8E3E",
  /** App background (dark theme is the default): installed-app splash and status bar. */
  backgroundColor: "#131313",
} as const;

/**
 * The ready-made profile the app opens with (there is no setup flow).
 * Change these to personalise the UPI. `pin` is the UPI PIN used to approve payments.
 */
export const DEFAULT_PROFILE = {
  name: "Sendhilkumar",
  phone: "9876543210",
  bankId: "sbi",
  /** Extra linked accounts (same UPI PIN). */
  extraBankIds: ["kotak", "canara", "iob"],
  pin: "1234",
  pinLength: 4 as 4 | 6,
};
