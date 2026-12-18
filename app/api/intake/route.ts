import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Plain-English intake is not implemented yet." },
    { status: 501 },
  );
}
