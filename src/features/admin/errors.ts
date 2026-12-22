/** Codes raised by the database, with what to do next. */
const messages: Record<string, string> = {
  SESSION_FULL: "This class is full. Choose another one.",
  SESSION_UNAVAILABLE: "This class can no longer be booked. Choose another one.",
  SESSION_CLOSED: "This has already started or been cancelled, so it can no longer be changed.",
  SESSION_HAS_BOOKINGS: "Guests are booked in this class, so its activity cannot change.",
  CAPACITY_BELOW_BOOKINGS: "More guests than that are already booked. Choose a higher capacity.",
  ALREADY_BOOKED: "This customer already has a place in this class.",
  ALREADY_CANCELLED: "This booking is cancelled, and its place was released. Create a new one instead.",
  BOOKING_NOT_FOUND: "This booking no longer exists.",
  BOOKING_CLOSED: "Only a confirmed booking can be moved.",
  BOOKING_NOT_STARTED: "This is only possible once the session has started.",
  SLOT_UNAVAILABLE: "Nobody suitable is free at this time. Choose another time or person.",
  STAFF_NOT_QUALIFIED: "This person is not qualified for this activity.",
  STAFF_UNAVAILABLE:
    "Someone needed here is not available: outside their hours, on time off, or already busy. Choose another time or person.",
  STAFF_HAS_COMMITMENTS:
    "Someone still has planned work that depends on this. Reassign or cancel it first, from the calendar.",
  ACTIVITY_UNAVAILABLE: "This activity is not available. Choose another one.",
  ACTIVITY_IN_USE: "This activity already has sessions, so its format cannot change.",
  DATE_IN_PAST: "Choose a date and time in the future.",
  NOT_FOUND: "This record no longer exists.",
  RATE_LIMITED: "There have been too many changes from here. Please try again in an hour.",
};

export const adminMessage = (code: string) =>
  messages[code] ?? "The change could not be saved, and nothing was modified. Please try again.";
export const isKnownAdminError = (code: string) => code in messages;
