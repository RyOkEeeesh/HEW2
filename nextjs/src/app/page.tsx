'use client';
import { Suspense, useEffect, useState } from 'react';
import { createSlider } from '@/types/slider';
import { ItemView } from '@/types/item';
import { ItemViewPoint, MainNavigation, Slider } from '@/app/components';
import { getItemServerAction } from '@/actions/itemActions/getItemServerAction';
import { getFavorites } from '@/actions/itemActions/favorite';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';

function HomeContent() {
  const { data: session } = useSession();
  const [item, setItem] = useState<ItemView[]>();
  const [likedItems, setLikedItems] = useState<Set<number>>(new Set());
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.get('q') || '';
    getItemServerAction(query).then(e => {
      if (e == undefined) return;
      setItem(e);
    });
  }, [searchParams]);

  useEffect(() => {
    if (session?.user?.id) {
      getFavorites().then(res => {
        if (res.data) {
          setLikedItems(new Set(res.data.map(i => i.productID)));
        }
      });
    }
  }, [session]);

  return (
    <div className="h-fit w-full">
      <Slider
        className="h-96 w-full"
        time={2}
        viewItems={[createSlider({ url: '/ad1.png' }), createSlider({ url: '/ad2.png' })]}
      />
      <div className="pt-2">
        {item && item.length === 0 ? (
          <div className="mt-10 w-full text-center text-gray-500">
            検索結果が見つかりませんでした
          </div>
        ) : (
          <ItemViewPoint
            items={item}
            userId={session?.user?.id ? Number(session.user.id) : undefined}
            likedItems={likedItems}
          />
        )}
      </div>
    </div>
  );
}

// メインコンポーネントでSuspenseを使用
export default function Home() {
  return (
    <MainNavigation>
      <Suspense fallback={<div className="w-full py-10 text-center">Loading...</div>}>
        <HomeContent />
      </Suspense>
    </MainNavigation>
  );
}
