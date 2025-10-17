type Props = {
  params: Promise<{
    userid: string;
    itemid: string;
  }>;
};

export default async function ItemPage({ params }: Props) {
  const { userid, itemid } = await params;

  return (
    <div>
      <h1>商品ページ</h1>
      <p>ユーザーID: {userid}</p>
      <p>アイテムID: {itemid}</p>
    </div>
  );
}