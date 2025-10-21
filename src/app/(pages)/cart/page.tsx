import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';

interface ItemInfo extends ItemView {
  amount: number;
}

type TestData = {
  items: ItemInfo[]
}

const item: ItemInfo = {
  title: '大阪万博',
  text: '',
  image: '/万博.png',
  price: 25100,
  userid: '12345',
  itemid: '98765',
  amount: 2
}

const testData: TestData = {
  items: [item]
}

function ItemList({item} : {
  item: ItemInfo
}) {
  return (
    <div className='relative p-4 m-4 h-30 w-100 rounded-lg flex items-center justify-start bg-amber-50'>
      <img src={item.image} alt={`${item.title}の画像`} className='h-25 w-25'/>
      <div className='flex-col p-3'>
        <p className='text-xs text-black '>出品者</p>
        <p className='text-2xl text-blue-500 w-20'>商品名</p>
        <p className='text-1xl font-medium text-amber-200'>料金</p>
      </div>
      <div className='w-10 h-10 ml-30 bg-amber-300'></div>
    </div>
    
  );
}


export default function Home(){
    return <MainNavgation>
        <div className='box-content h-auto w-130 rounded-lg border-2 bg-red-400 m-15' >
            <div className='flex-col mx-auto space-y-3'>
                {
                  testData.items.map((item, i) => <ItemList key={i} item={item} />)
                }
            </div>
        </div>
    </MainNavgation>
}

// 増やすと減らすのバタンー
const addBtn = document.getElementById("addBtn")
const reduceBtn  = document.getElementById("reduceBtn")