'use client';
import ItemViewPoint from '@/app/lib/@ItemViewStyle/page';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';
import { useState } from 'react';
import { CartSummary } from './cartSummary';
import ItemList from './clientItem';
import { CartSummaryType } from './type';
import { getCart } from '../action';
import { ItemInfo } from '../types';

export default function CartClient({
  initialCartItems,
  initialRecommendations,
  initialDeliveryCompanies,
  initialLikeDelivery,
}: {
  initialCartItems: ItemInfo[] | undefined | null;
  initialRecommendations: ItemView[] | undefined;
  initialDeliveryCompanies:
    | {
        companyID: number;
        companyName: string | null;
        value: number | null;
      }[]
    | undefined;
  initialLikeDelivery: { like: number | null }[] | undefined;
}) {
  const [cartItems, setCartItems] = useState<ItemInfo[] | undefined | null>(initialCartItems);
  const [item] = useState<ItemView[] | undefined>(initialRecommendations);

  const updateC = () => getCart().then(result => setCartItems(result));

  return (
    <MainNavgation isLoginWindow={true}>
      <div className="nv flex flex-col items-center pt-10">
        <div className="flex w-full flex-col items-center justify-center gap-10 lg:flex-row lg:items-start">
          <div className="flex h-full w-full flex-col gap-5 rounded-lg lg:w-auto">
            {cartItems?.length ? (
              cartItems.map((item, i) => <ItemList key={i} item={item} funcUpdate={updateC} />)
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center">
                <p className="text-2xl">カートには何も入っていません</p>
              </div>
            )}
          </div>
          <CartSummary
            cartSummary={
              { cartItems, initialDeliveryCompanies, initialLikeDelivery } as CartSummaryType
            }
          />
        </div>

        <div className="mx-5 mt-8 w-[65%] rounded-xl border-0 bg-white p-4">
          <h2 className="mb-3 text-2xl font-semibold text-black">おすすめ</h2>

          <div className="mb-5 h-1 w-full bg-amber-300"></div>

          <ItemViewPoint items={item} isValue={false} isExplanation={false} />
        </div>
      </div>
    </MainNavgation>
  );
}
