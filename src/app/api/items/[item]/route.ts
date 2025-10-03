import { NextRequest, NextResponse } from "next/server";

export function GET(
  request: NextRequest,
  context: { params: { item: string } }
): NextResponse {
  const requestedItem = context.params.item;

  return NextResponse.json(
    {
      status: 200,
      headers: {
        "reqData": requestedItem
      },
    },
  );
}