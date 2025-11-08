"use server";
import "server-only";
import {
  getItemByUserNameAndProductName,
  getTagByItemID,
} from "@/app/api/_sqlcall/item";
import { getAvatar } from "@/app/api/user/utilities/getavator";
import { getImage } from "@/app/api/user/utilities/getImage";

export type itemInfoType = {
  title: string;
  explanation: string;
  tag: string[];
  amount: number;
  itemImage: string[];
  user: {
    userName: string;
    userImage: string;
  };
};

export async function itemInfo(params: {
  userName: string;
  productName: string;
}): Promise<itemInfoType | null> {
  // 1. アイテム情報取得と初期バリデーション
  const items = await getItemByUserNameAndProductName({
    name: params.userName,
    productName: params.productName,
  });

  if (items.error || !items.data || items.data.length === 0) {
    console.log(items.error);
    return null;
  }
  if (items.data.length > 1) {
    console.error(`複数のアイテムが見つかりました:`, items.data);
    return null;
  }

  const item = items.data[0];
  const { T_products: product, T_users: user } = item;

  if (!product || !user) return null;

  // 2. 並列処理で複数のデータを同時取得
  const [tagResult, imageResult, userImage] = await Promise.all([
    getTagByItemID({ productID: product.productID }),
    getImage([
      "public",
      "user/",
      user.id.toString(),
      product.productID.toString(),
      "main.png",
    ]),
    getAvatar(user.id),
  ]);

  // 3. エラーチェック
  if (tagResult.error || imageResult.error || !imageResult.data || !userImage) {
    return null;
  }

  // 4. レスポンス構築
  return {
    title: product.name,
    explanation: product.description,
    tag:
      tagResult.data
        ?.map((e) => e.T_categories?.name)
        .filter((name): name is string => name != null) ?? [],
    amount: product.amount ?? 0,
    itemImage: [imageResult.data],
    user: {
      userName: user.nickName,
      userImage,
    },
  };
}
