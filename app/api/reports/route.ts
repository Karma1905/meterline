import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Report storage is not implemented yet." },
    { status: 501 },
  );
}
