import { NextResponse } from "next/server";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { getOpeningState } from "@/config/site";
import { checkRateLimit, getClientIp, isSameOriginRequest } from "@/lib/rate-limit";

interface NotifyPayload {
  eventType?: "click_event" | "notify_signup";
  fullName?: string;
  phone?: string;
  email?: string;
  activity?: string;
  source?: string;
  website?: string;
}

async function persistLocalRecord(record: Record<string, unknown>) {
  // Best-effort local JSONL capture in dev; ignored on read-only serverless filesystems
  try {
    const dir = path.join(process.cwd(), ".local-leads");
    await mkdir(dir, { recursive: true });
    await appendFile(
      path.join(dir, "coming-soon-events.jsonl"),
      JSON.stringify(record) + "\n",
      "utf8"
    );
  } catch {
    // Expected on read-only hosting environments (e.g. Vercel)
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ ok: false, error: "Forbidden origin." }, { status: 403 });
    }
    const ip = getClientIp(request);
    const rl = await checkRateLimit(`rl:notify:${ip}`, 20, 60);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many requests. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = (await request.json()) as NotifyPayload;
    const eventType = body.eventType ?? "notify_signup";
    const activity = body.activity?.trim() || "Explore Adventures";
    const source = body.source?.trim() || "website";
    const timestamp = new Date().toISOString();

    // Spam honeypot check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json(
        { ok: false, error: "Invalid submission detected." },
        { status: 400 }
      );
    }

    const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL?.trim();

    if (eventType === "click_event") {
      const clickRecord = {
        source: "shambhala-adventures-web",
        eventType: "enquire_click",
        activity,
        triggerSource: source,
        timestamp,
      };
      await persistLocalRecord(clickRecord);
      if (webhookUrl) {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(clickRecord),
        }).catch(() => null);
      }
      return NextResponse.json({ ok: true, captured: true });
    }

    const fullName = body.fullName?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const email = body.email?.trim() ?? "";

    const errors: Record<string, string> = {};
    if (fullName.length < 2) {
      errors.fullName = "Please enter your name.";
    }
    if (!/^[+\d][\d\s-]{7,15}$/.test(phone)) {
      errors.phone = "Please enter a valid phone / WhatsApp number.";
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ ok: false, errors }, { status: 400 });
    }

    const signupRecord = {
      source: "shambhala-adventures-web",
      eventType: "coming_soon_notify_signup",
      submittedAt: timestamp,
      fullName,
      phone,
      email: email || undefined,
      activity,
      triggerSource: source,
    };

    await persistLocalRecord(signupRecord);

    if (webhookUrl) {
      const upstream = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signupRecord),
      });

      if (!upstream.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: "Notification service is busy right now. Please try again or tap WhatsApp.",
          },
          { status: 502 }
        );
      }
    }

    const opening = getOpeningState();

    return NextResponse.json({
      ok: true,
      mode: webhookUrl ? "delivered" : "captured",
      notice: opening.isOpen
        ? "Thank you! Shambhala Adventures is now open in Palghar — our team will confirm your slot shortly."
        : `You're on the list! Shambhala Adventures opens on ${opening.dateLabel} — we'll notify you with opening slots.`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not process notification request." },
      { status: 400 }
    );
  }
}
