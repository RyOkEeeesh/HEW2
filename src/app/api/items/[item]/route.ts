import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest, { params }: { params: { item: string } }
): Promise<NextResponse> {
  const requestedItem = params.item;
  return NextResponse.json({ item: requestedItem });
}
