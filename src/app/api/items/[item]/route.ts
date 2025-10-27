import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ item: string }> }
): Promise<NextResponse> {
  const awaitedParams = await params;
  const requestedItem = awaitedParams.item;

  return NextResponse.json({ item: requestedItem });
}