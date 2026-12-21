import { NextRequest, NextResponse } from "next/server";
import { consumeRateLimit } from "@/lib/storage/abuse";
import { createSignup } from "@/lib/storage/signups";
import { signupSchema } from "@/lib/validation/signup";

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  try {
    if (!(await consumeRateLimit(`signups:${ip}`, 600, 5))) {
      return NextResponse.json(
        { error: "Too many requests. Wait ten minutes and try again." },
        { status: 429 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Signup protection is unavailable right now." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const input = signupSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json(
      { error: "Enter a valid work email and choose a signup type." },
      { status: 400 },
    );
  }

  try {
    await createSignup(input.data);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Your request could not be saved right now." },
      { status: 503 },
    );
  }
}
