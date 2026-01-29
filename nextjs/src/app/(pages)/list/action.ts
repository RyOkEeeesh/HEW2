"use server";
import { getItemsByUserId } from "@/app/actions/_sqlcall/item";
import { getAuth } from "@/app/actions/user/utilities/authentication";
import { getImage } from "@/app/actions/user/utilities/getImage";
import "server-only";
export async function getMyItems(): Promise<
  { image: string; id: string }[] | undefined
> {
  const auth = await getAuth();
  if (!auth.data) return undefined;

  const get = await getItemsByUserId({
    id: auth.data,
    isShare: { isShare: false, userid: auth.data },
  });
  const getAll = [get?.data];
  if (!getAll || getAll.length == 0) return undefined;

  const re = await Promise.all(
    getAll.flatMap(
      (arr) =>
        arr?.map(async (e) => {
          const igResult = await getImage([
            "user",
            `${e.creatorID}`,
            `${e.productID}`,
            "main.png",
          ]);
          let image: string = "null";
          if (igResult && igResult.error == null && igResult.data)
            image = igResult.data;
          return {
            image: image,
            id: e.publicID || "",
          };
        }) || [],
    ),
  );

  return re;
}
