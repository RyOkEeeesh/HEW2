"use server";
import "server-only";
import { getItem } from "../_sqlcall/item";
import { ItemView } from "@/app/types/item";
import { getImage } from "../user/utilities/getImage";
import { getUserNameByUserId } from "../_sqlcall/user";

export async function getItemServerAction(
  search?: string,
  StrictUser?: boolean | undefined,
  StrictTag?: boolean | undefined,
): Promise<ItemView[] | undefined> {
  const t = await getItem({
    offset: 0,
    limit: 100,
    search,
    StrictUser,
    StrictTag,
  });
  if (t.error != null || t.data == null) return undefined;
  const re: ItemView[] = await Promise.all(
    t.data.map(async (e) => {
      const igResult = await getImage([
        "public",
        "user",
        `${e.creatorID}`,
        `${e.productID}`,
        "main.png",
      ]);
      let image: string = "null";
      if (igResult && igResult.error == null && igResult.data)
        image = igResult.data;
      let user = "";
      if (e.creatorID != null) {
        const _user = await getUserNameByUserId({ userId: e.creatorID });
        if (_user.error == null && _user.data != null) {
          user = _user.data.nickName;
        }
      }
      return {
        id: e.productID,
        title: e.name,
        userName: user,
        text: e.description,
        image: image,
        price: e.amount ?? 0,
      };
    }),
  );

  return re;
}
