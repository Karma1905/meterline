import { ImageResponse } from "next/og";
import { getStoredReport } from "@/lib/storage/reports";

export const alt = "Meterline LLM cost savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ReportOpenGraphImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stored = await getStoredReport(id);
  const savings = stored?.public_report.monthlySavings ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f4f5ef",
          color: "#171a18",
          padding: 72,
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 4 }}>METERLINE</div>
        <div>
          <div style={{ fontSize: 38, marginBottom: 18 }}>Potential monthly savings</div>
          <div style={{ fontSize: 112, lineHeight: 1, fontWeight: 800 }}>
            ${Math.round(savings).toLocaleString("en-US")}
          </div>
        </div>
        <div style={{ width: 180, height: 12, background: "#b9db5b", borderRadius: 999 }} />
      </div>
    ),
    size,
  );
}
