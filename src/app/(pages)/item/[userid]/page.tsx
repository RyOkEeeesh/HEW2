import MainNavgation from "@/app/lib/@MainNavgation/page";

type Props = {
  params: Promise<{
    userid: string;
    itemid: string;
  }>;
};

export default async function ItemPage({ params }: Props) {
  let itemImage = ""
  let itemName = ""
  let explanation = ""
  let rating = ""
  let tag = []
  let amount = ""
  let userName = ""
  const { userid, itemid } = await params;
  if (userid == "1") {
    itemImage = `/image ${itemid}.png`;
    itemName = "万博マンホール";
    explanation = "2025万博"
    rating = "3"
    tag = ["大阪","ご当地","期間限定","セール中"]
    amount = "500"
    userName = "公式"

    



  }
  return (
    <MainNavgation>
      <h1>商品ページ</h1>
      <img src={itemImage} ></img>
      <p>ユーザーID: {userid}</p>
      <p>アイテムID: {itemid}</p>
      <p>商品名:{itemName}</p>
      <p>商品説明{explanation}</p>
      
    </MainNavgation>
  );


}