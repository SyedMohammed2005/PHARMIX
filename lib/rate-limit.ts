
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = Redis.fromEnv();

/**
 * Login protection:
 * Maximum 5 attempts per IP in 1 minute.
 */
export const loginRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "pharmix:login",
});

/**
 * General API protection:
 * Maximum 100 requests per user in 1 minute.
 */
export const apiRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, "1 m"),
  prefix: "pharmix:api",
});

/**
 * AI Copilot protection:
 * Maximum 10 requests per user in 1 minute.
 */
export const copilotRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 m"),
  prefix: "pharmix:copilot",
});

/**
 * Forgot Password protection:
 * Maximum 3 requests per IP in 15 minutes.
 */
export const forgotPasswordRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "15 m"),
  prefix: "pharmix:forgot-password",
});

/**
 * Reset Password protection:
 * Maximum 5 requests per IP in 15 minutes.
 */
export const resetPasswordRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "15 m"),
  prefix: "pharmix:reset-password",
});
