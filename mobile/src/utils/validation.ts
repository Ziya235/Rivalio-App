// Same rule as backend/utils/validation.js
const EMAIL_REGEX = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export const EMAIL_ERROR = "Email düzgün deyil. Nümunə: ad@mail.az";

export const isValidEmail = (value: string) => value.length <= 254 && EMAIL_REGEX.test(value);
