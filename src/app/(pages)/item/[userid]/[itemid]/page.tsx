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
  let tag;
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
      <div className="flex w-full justify-around">
    <div>
      <img src={itemImage} ></img>
    </div>
    <div>
      <h1>商品ページ</h1>
      <p>ユーザーID: {userid}</p>
      <p>アイテムID: {itemid}</p>
      <p className="text-2xl font-bold">商品名:{itemName}</p>
      <div className="flex display-flex">
      <p>評価:{rating}</p> 
      <p className="margin-left flex gap-6">タグ:
        {tag?.map((e,k)=><div key={k} className="">{e}</div>)}</p>
      </div>
      <button className='bg-amber-400 font-medium' >カートに入れる</button>
      <p>商品説明:{explanation}</p>
      <p>金額:{amount}</p>
      <p>出品者:{userName}</p>
      </div>

      </div>
      
      
    </MainNavgation>
  );


}