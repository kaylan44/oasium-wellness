/** Codes raised by the database functions, with what the visitor can do next. */
const messages: Record<string, string> = {
  SESSION_FULL: "The last place in this class has just been taken. Please choose another class.",
  SESSION_UNAVAILABLE: "This class can no longer be booked. Please choose another one.",
  ALREADY_BOOKED: "This email address already has a place in this class.",
  SLOT_UNAVAILABLE: "This time has just been taken. Please choose another one.",
  STAFF_NOT_QUALIFIED: "This person does not offer this session. Please choose someone else.",
  ACTIVITY_UNAVAILABLE: "This session is no longer offered. Please choose another activity.",
  RATE_LIMITED: "There have been too many bookings from here. Please try again in an hour.",
  INVALID: "Some details are not valid. Please check the form and try again.",
};
const FALLBACK = "The booking could not be completed, and nothing was recorded. Please try again.";

export type BookingFailure = { ok: false; message: string; chooseAgain: boolean };

const chooseAgainCodes = new Set([
  "SESSION_FULL",
  "SESSION_UNAVAILABLE",
  "SLOT_UNAVAILABLE",
  "STAFF_NOT_QUALIFIED",
  "ACTIVITY_UNAVAILABLE",
]);

export function bookingFailure(code: string): BookingFailure {
  return { ok: false, message: messages[code] ?? FALLBACK, chooseAgain: chooseAgainCodes.has(code) };
}

export const isKnownBookingError = (code: string) => code in messages;
