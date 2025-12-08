import {
  getOrderHistory,
  OrderHistory,
  OrderHistoryItem,
} from "@/app/api/_sqlcall/order";
import { getAuth } from "@/app/api/user/utilities/authentication";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { redirect } from "next/navigation";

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
            orders.map((order) => (
              <div
                key={order.deliveryID}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-6 py-4">
                  <div className="flex gap-4 text-sm text-gray-600">
                    <div>
                      <p className="font-semibold">注文日</p>
                      <p>
                        {order.saleDate
                          ? new Date(order.saleDate).toLocaleDateString()
                          : "日付不明"}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold">合計金額</p>
                      <p>¥{order.totalAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="font-semibold">配送状況</p>
                      <p>{order.deliveryStatus}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-500">
                      注文番号 # {order.deliveryID}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-gray-100">
                  {order.items.map((item: OrderHistoryItem, index: number) => (
                    <div key={index} className="flex gap-6 p-6">
                      <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="h-full w-full object-cover object-center"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gray-100 text-gray-400">
                            No Img
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col">
                        <div className="flex justify-between text-base font-medium text-gray-900">
                          <h3>{item.productName}</h3>
                          <p>¥{item.totalPrice?.toLocaleString()}</p>
                        </div>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.materialName} / {item.width}x{item.height}x
                          {item.depth}
                        </p>
                        <div className="flex flex-1 items-end justify-between text-sm">
                          <p className="text-gray-500">数量: {item.quantity}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </MainNavgation>
  );
}
