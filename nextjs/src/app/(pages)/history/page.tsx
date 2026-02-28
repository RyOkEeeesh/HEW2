import { getOrderHistory, OrderHistory } from '@/database/functions/order';
import { getAuth } from '@/actions/user/utilities/authentication';
import { MainNavigation } from '@/app/components';
import HistoryItem from './client';

export default async function HistoryPage() {
  const au = await getAuth(true);
  if (!au) return;
  const result = await getOrderHistory({ userID: au });
  const orders: OrderHistory[] = result ? result : [];

  return (
    <MainNavigation>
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
    </MainNavigation>
  );
}
