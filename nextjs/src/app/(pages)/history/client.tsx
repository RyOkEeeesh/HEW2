'use client';

import { OrderHistory, OrderHistoryItem } from '@/app/actions/_sqlcall/order';
import Image from 'next/image';
import Link from 'next/link';

export default function HistoryItem({ orders }: { orders: OrderHistory[] }) {
  return (
    <>
      {orders.map((order) => (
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
                    : '日付不明'}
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
                注文番号 # {order.deliveryID.slice(0, 8)}...
              </p>
              <Link
                href={`/history/${order.deliveryID}`}
                className="mt-1 inline-block text-xs font-medium text-indigo-600 hover:text-indigo-500"
              >
                詳細を見る &rarr;
              </Link>
            </div>
          </div>

          <Link href={`/history/${order.deliveryID}`} className="block">
            <div className="divide-y divide-gray-100 transition-colors hover:bg-gray-50">
              {order.items.map((item: OrderHistoryItem, index: number) => (
                <div key={index} className="flex gap-6 p-6">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md border border-gray-200">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.productName}
                        fill
                        className="object-cover object-center"
                        unoptimized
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
          </Link>
        </div>
      ))}
    </>
  );
}
