import MainNavgation from "@/app/lib/@MainNavgation/page";


export default async function ItemPage({ params }: { params: Promise<{ userid: string }> }) {
  const { userid } = await params;

  return (
    <MainNavgation>
      <h1>商品ページ</h1>
      <p>ユーザーID: {userid}</p>
    </MainNavgation>
  );
}