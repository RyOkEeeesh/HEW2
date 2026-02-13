import {
  getDeliveryDetail,
  DeliveryDetail,
} from '@/app/actions/_sqlcall/getDeliveryDetail';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDeliveryDetailL } from './action';
import { Hash } from 'lucide-react';

export default async function HistoryDetailPage({
  params,
}: {
  params: Promise<{ deliveryID: string }>;
}) {
  const { deliveryID } = await params;
  const result = await getDeliveryDetailL({ deliveryID });

  if (!result || !result.success || !result.data) {
    return (
      <MainNavgation>
        <div className="nv flex w-full flex-col items-center justify-center text-center text-3xl">
          <p>商品が見つかりませんでした</p>
        </div>
      </MainNavgation>
    );
  }

  const detail: DeliveryDetail = result.data;

  // ステータスに応じた色分け
  const getStatusColor = (status: string) => {
    switch (status) {
      case '配送済み':
        return 'bg-green-100 text-green-800';
      case '発送済み':
        return 'bg-blue-100 text-blue-800';
      case '注文確認中':
        return 'bg-yellow-100 text-yellow-800';
      case 'キャンセル':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <MainNavgation>
      <div className="nv flex w-full flex-col items-center bg-gray-50/50 p-8 text-black">
        <div className="w-full max-w-4xl">
          {/* パンくずリスト的なナビゲーション */}
          <Link
            href="/history"
            className="mb-6 inline-flex items-center text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
          >
            ← 注文履歴に戻る
          </Link>

          <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <h1 className="flex gap-2 text-3xl font-bold text-gray-900">
              注文詳細
              <div className="flex items-center gap-1">
                <span className="flex items-center text-xl">
                  <Hash />
                  {detail.deliveryID}
                </span>
              </div>
            </h1>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${getStatusColor(
                detail.deliveryStatus,
              )}`}
            >
              {detail.deliveryStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* 左側: 商品リスト */}
            <div className="flex flex-col gap-6 lg:col-span-2">
              <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 px-6 py-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    注文商品
                  </h2>
                </div>
                <div className="divide-y divide-gray-100">
                  {detail.items.map((item, index) => (
                    <div key={index} className="flex gap-6 p-6">
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.productName}
                            fill
                            className="object-cover object-center"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-400">
                            No Item
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex justify-between">
                            <h3 className="text-base font-medium text-gray-900 hover:text-blue-300">
                              <Link
                                href={`/item/${item.userName}/${item.productName}`}
                              >
                                {item.productName}
                              </Link>
                            </h3>
                            <p className="font-medium text-gray-900">
                              ¥{item.totalPrice?.toLocaleString()}
                            </p>
                          </div>
                          <p className="mt-1 text-sm text-gray-500">
                            {item.materialName} / {item.width}x{item.height}x
                            {item.depth}
                          </p>
                        </div>
                        <div className="flex justify-between text-sm">
                          <p className="text-gray-500">数量: {item.quantity}</p>
                          {/* ここに詳細ボタンなどを追加する余地あり */}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-gray-900">
                  支払い情報
                </h2>
                <div className="flex justify-between border-t border-gray-100 pt-4">
                  <span className="font-medium text-gray-900">合計金額</span>
                  <span className="text-xl font-bold text-gray-900">
                    ¥{detail.totalAmount.toLocaleString()}
                  </span>
                </div>
              </section>
            </div>

            {/* 右側: 配送情報など */}
            <div className="flex flex-col gap-6 lg:col-span-1">
              <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-gray-900">
                  配送先住所
                </h2>
                <div className="flex flex-col gap-1 text-sm text-gray-600">
                  <p className="font-medium text-gray-900">{detail.name} 様</p>
                  <p>〒{detail.postNumber}</p>
                  <p>{detail.address}</p>
                  <p>{detail.phoneNumber}</p>
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-gray-900">
                  配送状況詳細
                </h2>
                <div className="flex flex-col gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">注文日</span>
                    <span className="font-medium text-gray-900">
                      {detail.saleDate
                        ? new Date(detail.saleDate).toLocaleDateString()
                        : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">配送予定/完了日</span>
                    <span className="font-medium text-gray-900">
                      {detail.deliveryDate
                        ? new Date(detail.deliveryDate).toLocaleDateString()
                        : '未定'}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-gray-100 pt-3">
                    <span className="text-gray-500">追跡番号</span>
                    <span className="font-mono font-medium text-gray-900">
                      {detail.trackingNumber || 'なし'}
                    </span>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </MainNavgation>
  );
}
