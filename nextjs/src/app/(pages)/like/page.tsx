"use client";

import { useEffect, useState } from "react";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import ItemViewPoint from "@/app/lib/@ItemViewStyle/page";
import { getFavorites } from "@/app/actions/itemActions/favorite";
import { useSession } from "next-auth/react";
import { ItemView } from "@/app/types/item";

import { Box, Text, Heading } from "@chakra-ui/react";

export default function FavoriteListPage() {
  const { status: session } = useSession();
  const [items, setItems] = useState<ItemView[]>([]);
  const [likedItems, setLikedItems] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    if (session === "authenticated") {
      getFavorites().then((res) => {
        if (res.data) {
          const mappedItems: ItemView[] = res.data.map((item: any) => ({
            id: item.productID,
            title: item.name,
            userName: item.creatorName || "Unknown",
            text: item.description,
            image: item.image || "/products/manhole_osaka.png", // Use fetched image or fallback
            price: item.amount || 0,
          }));
          setItems(mappedItems);
          setLikedItems(new Set(mappedItems.map((i) => i.id)));
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [session]);

  if (loading) return <Box>Loading...</Box>;

  return (
    <MainNavgation>
      <Box w="full" px={10} pt={10}>
        <Heading as="h1" fontSize="3xl" fontWeight="bold" mb={6}>お気に入り一覧</Heading>
        {items.length === 0 ? (
          <Text>お気に入りの商品はありません。</Text>
        ) : (
          <ItemViewPoint 
            items={items} 
            likedItems={likedItems}
          />
        )}
      </Box>
    </MainNavgation>
  );
}
