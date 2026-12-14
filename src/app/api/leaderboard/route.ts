import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cleanDisplayName, isVulgarName, maskIfVulgar } from "@/lib/profanity";
import { checkRateLimit, getClientIp, isSameOriginRequest } from "@/lib/rate-limit";

export interface LeaderboardEntry {
  id: string;
  name: string;
  timeSec: number;
  createdAt: string;
}

const MAX_ENTRIES = 10;
const MIN_CLEAR_TIME_SEC = 4.0;
const MAX_CLEAR_TIME_SEC = 180;
const REDIS_KEY = "shambhala:sniper:top10";
const LOCAL_FILE = path.join(process.cwd(), ".local-leads", "sniper-top10.json");

let memoryEntries: LeaderboardEntry[] = [];

function getRedisConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ??
    process.env.KV_REST_API_URL ??
    ""
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    process.env.KV_REST_API_TOKEN ??
    ""
  ).trim();

  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

function normalizeEntries(raw: unknown): LeaderboardEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is LeaderboardEntry => {
      if (!item || typeof item !== "object") return false;
      const e = item as Partial<LeaderboardEntry>;
      return (
        typeof e.id === "string" &&
        typeof e.name === "string" &&
        typeof e.timeSec === "number" &&
        Number.isFinite(e.timeSec) &&
        e.timeSec >= MIN_CLEAR_TIME_SEC &&
        e.timeSec <= MAX_CLEAR_TIME_SEC
      );
    })
    .map((e) => ({
      id: e.id,
      name: maskIfVulgar(e.name),
      timeSec: Number(e.timeSec.toFixed(2)),
      createdAt:
        typeof e.createdAt === "string" ? e.createdAt : new Date().toISOString(),
    }))
    .sort((a, b) => a.timeSec - b.timeSec)
    .slice(0, MAX_ENTRIES);
}

async function readStore(): Promise<{
  entries: LeaderboardEntry[];
  storage: "redis" | "local" | "memory";
}> {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(redis.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redis.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(["GET", REDIS_KEY]),
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        const parsed = data.result ? (JSON.parse(data.result) as unknown) : [];
        const entries = normalizeEntries(parsed);
        memoryEntries = entries;
        return { entries, storage: "redis" };
      }
    } catch {
      // Fall through to local/memory fallback
    }
  }

  try {
    const raw = await readFile(LOCAL_FILE, "utf8");
    const entries = normalizeEntries(JSON.parse(raw) as unknown);
    memoryEntries = entries;
    return { entries, storage: "local" };
  } catch {
    return { entries: normalizeEntries(memoryEntries), storage: "memory" };
  }
}

async function writeStore(
  entries: LeaderboardEntry[]
): Promise<"redis" | "local" | "memory"> {
  const cleanTop10 = normalizeEntries(entries);
  memoryEntries = cleanTop10;

  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(redis.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redis.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(["SET", REDIS_KEY, JSON.stringify(cleanTop10)]),
      });
      if (res.ok) return "redis";
    } catch {
      // Fall through
    }
  }

  try {
    await mkdir(path.dirname(LOCAL_FILE), { recursive: true });
    await writeFile(LOCAL_FILE, JSON.stringify(cleanTop10, null, 2), "utf8");
    return "local";
  } catch {
    return "memory";
  }
}

export async function GET() {
  const { entries, storage } = await readStore();
  return NextResponse.json(
    { ok: true, storage, entries },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ ok: false, error: "Forbidden origin." }, { status: 403 });
    }
    const ip = getClientIp(request);
    const rl = await checkRateLimit(`rl:leaderboard:${ip}`, 12, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many score submissions. Please wait a minute." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = (await request.json()) as {
      name?: string;
      timeSec?: number;
      showName?: boolean;
    };

    const timeSec = Number(body.timeSec);
    if (!Number.isFinite(timeSec) || timeSec < MIN_CLEAR_TIME_SEC || timeSec > MAX_CLEAR_TIME_SEC) {
      return NextResponse.json(
        { ok: false, error: "Invalid clear time recorded." },
        { status: 400 }
      );
    }

    const showName = body.showName !== false;
    let displayName = "Anonymous";

    if (showName) {
      const cleaned = cleanDisplayName(body.name ?? "");
      if (cleaned.length < 2) {
        return NextResponse.json(
          { ok: false, error: "Enter at least 2 characters or uncheck the box to post anonymously." },
          { status: 400 }
        );
      }
      if (isVulgarName(cleaned)) {
        return NextResponse.json(
          {
            ok: false,
            isVulgar: true,
            error: "Name hidden — vulgar or disguised words are not allowed on the board.",
          },
          { status: 400 }
        );
      }
      displayName = cleaned;
    }

    const { entries: current } = await readStore();
    const roundedTime = Number(timeSec.toFixed(2));
    const entry: LeaderboardEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: displayName,
      timeSec: roundedTime,
      createdAt: new Date().toISOString(),
    };

    const nextTop10 = normalizeEntries([...current, entry]);
    const storage = await writeStore(nextTop10);
    const rankIndex = nextTop10.findIndex((item) => item.id === entry.id);

    return NextResponse.json(
      {
        ok: true,
        storage,
        madeTop10: rankIndex !== -1,
        rank: rankIndex !== -1 ? rankIndex + 1 : null,
        entries: nextTop10,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not save leaderboard score." },
      { status: 400 }
    );
  }
}
