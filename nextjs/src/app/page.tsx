'use client';
import { Suspense, useEffect, useState } from 'react';
import MainNavgation from './lib/@MainNavgation/page';
import Slider from './lib/@slider/page';
import { createSlider } from './types/slider';
import { ItemView } from './types/item';
import ItemViewPoint from './lib/@ItemViewStyle/page';
import { getItemServerAction } from './actions/itemActions/getItemServerAction';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { getFavorites } from './actions/itemActions/favorite';
import { Box } from '@chakra-ui/react';

function HomeContent() {
  const { data: session } = useSession();
  const [item, setItem] = useState<ItemView[]>();
  const [likedItems, setLikedItems] = useState<Set<number>>(new Set());
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.get('q') || '';
    getItemServerAction(query).then((e) => {
      if (e == undefined) return;
      setItem(e);
    });
  }, [searchParams]);

  useEffect(() => {
    if (session?.user?.id) {
      getFavorites().then((res) => {
        if (res.data) {
          setLikedItems(new Set(res.data.map((i) => i.productID)));
        }
      });
    }
  }, [session]);

  return (
    <Box h="fit-content" w="full">
      <Slider
        className="h-96 w-full"
        time={2}
        viewItems={[
          createSlider({ url: '/ad1.png' }),
          createSlider({ url: '/ad2.png' }),
        ]}
      />
      <Box pt={2}>
        {item && item.length === 0 ? (
          <Box mt={10} w="full" textAlign="center" color="gray.500">
            検索結果が見つかりませんでした
          </Box>
        ) : (
          <ItemViewPoint
            items={item}
            userId={session?.user?.id ? Number(session.user.id) : undefined}
            likedItems={likedItems}
          />
        )}
      </Box>
    </Box>
  );
}

// メインコンポーネントでSuspenseを使用
export default function Home() {
  return (
    <MainNavgation>
      <Suspense
        fallback={<Box w="full" py={10} textAlign="center">Loading...</Box>}
      >
        <HomeContent />
      </Suspense>
    </MainNavgation>
  );
}
