import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Checks the "Bearer <secret>" header that Vercel Cron sends. Closed when no secret is set. */
export function isAuthorizedCron(header: string | null, secret: string | undefined) {
  if (!secret || !header) return false;
  return timingSafeEqual(digest(header), digest(`Bearer ${secret}`));
}
