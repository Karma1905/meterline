import type { PublicReport } from "@/lib/validation/report";
import { getSupabaseAdmin } from "./supabase";

export interface StoredReport {
  public_id: string;
  public_report: PublicReport;
  created_at: string;
}

export async function createStoredReport(
  publicId: string,
  report: PublicReport,
): Promise<StoredReport> {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Report storage is unavailable.");

  const { data, error } = await supabase
    .from("meterline_reports")
    .insert({ public_id: publicId, public_report: report })
    .select("public_id, public_report, created_at")
    .single();

  if (error) throw new Error(error.message);
  return data as StoredReport;
}

export async function getStoredReport(
  publicId: string,
): Promise<StoredReport | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("meterline_reports")
    .select("public_id, public_report, created_at")
    .eq("public_id", publicId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as StoredReport | null;
}

export async function createLead(
  publicId: string,
  lead: {
    email: string;
    companyName?: string;
    role?: string;
    monthlyLlmSpendBand?: string;
  },
): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Report storage is unavailable.");

  const { data: report } = await supabase
    .from("meterline_reports")
    .select("id")
    .eq("public_id", publicId)
    .single();

  if (!report) throw new Error("Report was not found.");

  const { error } = await supabase.from("meterline_leads").insert({
    report_id: report.id,
    email: lead.email,
    company_name: lead.companyName || null,
    role: lead.role || null,
    monthly_llm_spend_band: lead.monthlyLlmSpendBand || null,
  });

  if (error) throw new Error(error.message);
}
