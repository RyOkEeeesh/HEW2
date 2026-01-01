import MainNavgation from "@/app/lib/@MainNavgation/page";

type Props = {
  params: Promise<{
    userid: string;
    itemid: string;
  }>;
};

export default async function ItemPage({ params }: Props) {

  const { userid, itemid } = await params;





  }
  return (
    <MainNavgation>
      <h1>商品ページaaaa</h1>
      <p>ユーザーID: {userid}</p>
      <p>アイテムID: {itemid}</p>

    </MainNavgation>
  );


}