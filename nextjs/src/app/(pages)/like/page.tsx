"use client";

import { useEffect, useState } from "react";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { ItemViewPoint } from "@/app/lib/@ItemViewStyle/page";
import { getFavorites } from "@/app/api/itemActions/favorite";
import { useSession } from "next-auth/react";
import { ItemView } from "@/app/types/item";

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

  if (loading) return <div>Loading...</div>;

  return (
    <MainNavgation>
      <div className="w-full px-10 pt-10">
        <h1 className="text-3xl font-bold mb-6">お気に入り一覧</h1>
        {items.length === 0 ? (
          <p>お気に入りの商品はありません。</p>
        ) : (
          <ItemViewPoint 
            items={items} 
            likedItems={likedItems}
          />
        )}
      </div>
    </MainNavgation>
  );
}
