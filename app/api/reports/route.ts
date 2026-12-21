import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { Resend } from "resend";
import { calculateCostReport } from "@/lib/cost-engine/engine";
import { createLead, createStoredReport } from "@/lib/storage/reports";
import { saveReportSchema } from "@/lib/validation/report";

const leadRateLimit = new Map<string, { count: number; expiresAt: number }>();

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

function isLeadRateLimited(ip: string): boolean {
  const now = Date.now();
  const current = leadRateLimit.get(ip);
  if (!current || current.expiresAt <= now) {
    leadRateLimit.set(ip, { count: 1, expiresAt: now + 600_000 });
    return false;
  }
  if (current.count >= 5) return true;
  current.count += 1;
  return false;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isLeadRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many report requests. Wait ten minutes and try again." },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const input = saveReportSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json(
      { error: "Enter a valid email and a valid report." },
      { status: 400 },
    );
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return NextResponse.json(
      { error: "Report saving is unavailable right now." },
      { status: 503 },
    );
  }

  try {
    const report = {
      ...calculateCostReport(input.data.workloadLines),
      workloadLines: input.data.workloadLines,
    };
    const publicId = randomUUID();
    await createStoredReport(publicId, report);
    await createLead(publicId, {
      email: input.data.lead.email,
      companyName: input.data.lead.companyName,
      role: input.data.lead.role,
      monthlyLlmSpendBand: input.data.lead.monthlyLlmSpendBand,
    });

    const appUrl = (
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    ).replace(/\/$/, "");
    const publicUrl = `${appUrl}/r/${publicId}`;

    if (process.env.RESEND_API_KEY && process.env.REPORT_EMAIL_FROM) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: process.env.REPORT_EMAIL_FROM,
        to: input.data.lead.email,
        subject: `Your Costwise report: ${report.monthlySavings.toLocaleString("en-US", { style: "currency", currency: "USD" })}/month potential savings`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;color:#171a18">
            <h1>Your LLM cost report</h1>
            <p>Estimated current spend: <strong>${report.currentMonthlyCost.toLocaleString("en-US", { style: "currency", currency: "USD" })}</strong> per month</p>
            <p>Estimated annual savings: <strong>${report.annualSavings.toLocaleString("en-US", { style: "currency", currency: "USD" })}</strong></p>
            <p><a href="${publicUrl}" style="display:inline-block;padding:12px 16px;background:#171a18;color:white;text-decoration:none;border-radius:6px">View your report</a></p>
            <p style="color:#687068;font-size:12px">Public report links do not include your email or company details.</p>
          </div>
        `,
      });
    }

    return NextResponse.json({
      publicId,
      publicUrl,
      emailSent: Boolean(
        process.env.RESEND_API_KEY && process.env.REPORT_EMAIL_FROM,
      ),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Report storage failed";
    return NextResponse.json(
      { error: `Report storage failed: ${message}` },
      { status: 500 },
    );
  }
}
