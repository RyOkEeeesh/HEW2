"use server";
import { getDeliveryDetail } from "@/app/actions/_sqlcall/getDeliveryDetail";
import { getAuth } from "@/app/actions/user/utilities/authentication";
import "server-only";

export async function getDeliveryDetailL(params: { deliveryID: string }) {
  const p = await params;
  const au = await getAuth();
  if (!au.data) return undefined;

  return getDeliveryDetail({
    deliveryID: p.deliveryID,
    userID: au.data,
  });
}
