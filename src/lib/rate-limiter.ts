import mongoose, { Schema, Model, Document } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";

interface IRateLimitDoc extends Document {
  key: string;
  count: number;
  expiresAt: Date;
}

const RateLimitSchema = new Schema<IRateLimitDoc>(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, required: true, default: 1 },
    expiresAt: { type: Date, required: true },
  },
  { collection: "rate_limits" }
);

RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const RateLimit: Model<IRateLimitDoc> =
  mongoose.models?.RateLimit || mongoose.model<IRateLimitDoc>("RateLimit", RateLimitSchema);

// Emergency in-memory fallback if MongoDB is temporarily unreachable
const fallbackStore = new Map<string, { timestamps: number[] }>();

function checkFallbackRateLimit(identifier: string, limit: number, windowMs: number) {
  const now = Date.now();
  const windowStart = now - windowMs;
  let record = fallbackStore.get(identifier);
  if (!record) {
    record = { timestamps: [] };
    fallbackStore.set(identifier, record);
  }
  record.timestamps = record.timestamps.filter((t) => t > windowStart);
  if (record.timestamps.length >= limit) {
    return {
      success: false,
      remaining: 0,
      resetTime: record.timestamps[0] + windowMs,
    };
  }
  record.timestamps.push(now);
  return {
    success: true,
    remaining: limit - record.timestamps.length,
    resetTime: now + windowMs,
  };
}

/**
 * Distributed MongoDB TTL-backed sliding/fixed window rate limiter.
 * Safe across Vercel serverless instances.
 */
export async function checkRateLimit(
  identifier: string,
  limit: number = 5,
  windowMs: number = 10 * 60 * 1000
): Promise<{ success: boolean; remaining: number; resetTime: number }> {
  const now = Date.now();
  const nowDate = new Date(now);
  const expiresAt = new Date(now + windowMs);

  try {
    await connectToDatabase();

    // 1. Increment an active (unexpired) window atomically
    const active = await RateLimit.findOneAndUpdate(
      { key: identifier, expiresAt: { $gt: nowDate } },
      { $inc: { count: 1 } },
      { new: true }
    ).lean();

    if (active) {
      return {
        success: active.count <= limit,
        remaining: Math.max(0, limit - active.count),
        resetTime: new Date(active.expiresAt).getTime(),
      };
    }

    // 2. Initialize or reset expired window
    try {
      const fresh = await RateLimit.findOneAndUpdate(
        {
          key: identifier,
          $or: [{ expiresAt: { $lte: nowDate } }, { expiresAt: { $exists: false } }],
        },
        { $set: { count: 1, expiresAt } },
        { upsert: true, new: true }
      ).lean();

      const count = fresh?.count ?? 1;
      return {
        success: count <= limit,
        remaining: Math.max(0, limit - count),
        resetTime: fresh?.expiresAt ? new Date(fresh.expiresAt).getTime() : expiresAt.getTime(),
      };
    } catch (err: any) {
      // Concurrent upsert race (duplicate key): increment the newly created window
      if (err?.code === 11000) {
        const retried = await RateLimit.findOneAndUpdate(
          { key: identifier, expiresAt: { $gt: nowDate } },
          { $inc: { count: 1 } },
          { new: true }
        ).lean();
        if (retried) {
          return {
            success: retried.count <= limit,
            remaining: Math.max(0, limit - retried.count),
            resetTime: new Date(retried.expiresAt).getTime(),
          };
        }
      }
      throw err;
    }
  } catch (err: any) {
    console.warn("[RateLimiter] MongoDB fallback activated:", err?.message || err);
    return checkFallbackRateLimit(identifier, limit, windowMs);
  }
}

export function getClientIp(reqHeaders: Headers): string {
  return (
    reqHeaders.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    reqHeaders.get("cf-connecting-ip")?.trim() ||
    reqHeaders.get("x-real-ip")?.trim() ||
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "127.0.0.1"
  );
}
