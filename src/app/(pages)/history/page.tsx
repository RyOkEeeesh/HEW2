import {
  getOrderHistory,
  OrderHistory,
  OrderHistoryItem,
} from "@/app/api/_sqlcall/order";
import { getAuth } from "@/app/api/user/utilities/authentication";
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
      <div className="flex w-full flex-col items-center p-8 text-black">
        <h1 className="mb-8 text-3xl font-bold">注文履歴</h1>
        <div className="flex w-full max-w-4xl flex-col gap-6">
          {orders.length === 0 ? (
            <div className="text-center text-gray-500">
              <p>注文履歴がありません。</p>
            </div>
          ) : (
            <HistoryItem orders={orders} />
          )}
        </div>
      </div>
    </MainNavgation>
  );
}
