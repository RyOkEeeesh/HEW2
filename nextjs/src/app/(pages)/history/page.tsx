import { getOrderHistory, OrderHistory } from "@/app/actions/_sqlcall/order";
import { getAuth } from "@/app/actions/user/utilities/authentication";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { redirect } from "next/navigation";
import HistoryItem from "./client";

export default async function HistoryPage() {
  const auth = await getAuth(true);
  if (!auth.data) redirect("/");
  const result = await getOrderHistory({ userID: auth.data });
  const orders: OrderHistory[] = result.success ? result.data : [];

  return (
    <MainNavgation>
      <HistoryItem orders={orders} />
    </MainNavgation>
  );
}
