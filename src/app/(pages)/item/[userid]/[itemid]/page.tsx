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
      <img src={itemImage}></img>
    </div>
    <div className="bg-white p-8 rounded-2xl max-w-lg w-full">

      <h1>商品ページ</h1>
      {/* <p>ユーザーID: {userid}</p> */}
      {/* <p>アイテムID: {itemid}</p> */}

      <p className="text-2xl font-bold text-gray-900 mb-4">商品名:{itemName}</p>
      <div className="flex flex-col gap-2 mb-2">
    <div className="flex-wrap items-center gap-4 mb-4">
      <p className="flex items-center"><span className="font-semibold
      text-gray-700 mr-1">評価:⭐{rating}</span></p>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-gray-700">タグ:</span>
        {tag?.map((e,k)=> ( <span key={k} className="bg-gray-300
        text-gray-800 px-3 py-1 rounded-full text-sm font-medium shadow-sm" >{e} </span>))}</div>
      </div>
    </div>

      <button className='bg-amber-400 hover:bg-amber-500
      text-black text-2xl font-semibold  px-8 py-2 round-lg
      shadow-md transition mb-3' >カートに入れる</button>

      <p className="text-x1 font-bold text-gray-900 mt-3">金額:{amount}</p>

      <div className="mt-6 space-y-2 text-gray-700 leading-relaxed">
      <p>商品説明:{explanation}</p>
      </div>


      <p className="text-gray-500">出品者:{userName}</p>
      </div>

      </div>
      
      
    </MainNavgation>
  );


}