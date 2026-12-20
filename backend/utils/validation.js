export const COMPETITION_NAME_MIN = 4;
export const MIN_KICKOFF_LEAD_MS = 60 * 60 * 1000;

export const KICKOFF_TOO_SOON_MESSAGE =
  "Oyun vaxtı keçmişdə ola bilməz. Ən azı 1 saat sonra seçin.";

const EMAIL_REGEX = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export const isValidEmail = (value) =>
  typeof value === "string" && value.length <= 254 && EMAIL_REGEX.test(value);

/** Trimmed string, or "" for anything that is not a non-blank string. */
export const cleanText = (value) =>
  typeof value === "string" ? value.trim() : "";

/** Same leniency as the clients (1s), so "exactly 1 hour from now" passes. */
export const isKickoffTooSoon = (date, now = Date.now()) =>
  date.getTime() < now + MIN_KICKOFF_LEAD_MS - 1000;
