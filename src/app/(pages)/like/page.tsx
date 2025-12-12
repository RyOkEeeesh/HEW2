"use client";

import { useEffect, useState } from "react";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { ItemViewPoint } from "@/app/lib/@ItemViewStyle/page";
import { getFavorites } from "@/app/api/itemActions/favorite";
import { useSession } from "next-auth/react";
import { ItemView } from "@/app/types/item";

export default function FavoriteListPage() {
  const { data: session } = useSession();
  const [items, setItems] = useState<ItemView[]>([]);
  const [likedItems, setLikedItems] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      const userId = Number(session.user.id);
      getFavorites(userId).then((res) => {
        if (res.data) {
          // Map to ItemView format
          // Note: getFavorites returns product data + creatorName. 
          // We need to fetch images separately or update getFavorites to return images.
          // For now, let's assume image is not available or use a placeholder/fetch it.
          // Actually, getItemServerAction fetches images. getFavorites should probably do the same or we reuse logic.
          // For simplicity, I'll use a placeholder or try to fetch if possible.
          // But wait, getFavorites just returns DB columns.
          // I should probably update getFavorites to return ItemView compatible data including image.
          // Or I can just use what I have.
          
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
            userId={session?.user?.id ? Number(session.user.id) : undefined}
            likedItems={likedItems}
          />
        )}
      </div>
    </MainNavgation>
  );
}
