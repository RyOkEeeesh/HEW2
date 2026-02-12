'use client';
import Image from 'next/image';
import ItemViewPoint from '@/app/lib/@ItemViewStyle/page';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';
import { JapaneseYen, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { CartSummary } from './CartSummary';
import {
  changeCartMaterial,
  getCart,
  getMaterialsField,
  ItemInfo,
  updateCart,
  updateCartPrice,
} from './action';

export default function CartClient({
  initialCartItems,
  initialRecommendations,
  initialDeliveryCompanies,
  initialLikeDelivery,
}: {
  initialCartItems: ItemInfo[] | undefined;
  initialRecommendations: ItemView[] | undefined;
  initialDeliveryCompanies:
    | {
        companyID: number;
        companyName: string | null;
        value: number | null;
      }[]
    | undefined;
  initialLikeDelivery: { like: number | null }[] | undefined;
}) {
  const [cartItems, setCartItems] = useState<ItemInfo[] | undefined>(
    initialCartItems,
  );
  const [item] = useState<ItemView[] | undefined>(initialRecommendations);

  const updateC = () => {
    getCart().then(result => {
      setCartItems(result);
    });
  };

  return (
    <MainNavgation isLoginWindow={true}>
      <div className="nv flex flex-col items-center pt-10">
        <div className="flex w-full flex-col items-center justify-center gap-10 lg:flex-row lg:items-start">
          <div className="flex h-full w-full flex-col gap-5 rounded-lg lg:w-auto">
            {cartItems?.length ? (
              cartItems.map((item, i) => (
                <ItemList key={i} item={item} funcUpdate={updateC} />
              ))
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center">
                <p className="text-2xl">カートには何も入っていません</p>
              </div>
            )}
          </div>
          <CartSummary
            cartItems={cartItems}
            initialDeliveryCompanies={initialDeliveryCompanies}
            initialLikeDelivery={initialLikeDelivery}
          />
        </div>

        <div className="mx-5 mt-8 w-[65%] rounded-xl border-0 bg-white p-4">
          <h2 className="mb-3 text-2xl font-semibold text-black">おすすめ</h2>

          <div className="mb-5 h-1 w-full bg-amber-300"></div>

          <ItemViewPoint items={item} isValue={false} isExplanation={false} />
        </div>
      </div>
    </MainNavgation>
  );
}

function ItemList({
  item,
  funcUpdate,
}: {
  item: ItemInfo;
  funcUpdate: () => void;
}) {
  const [isSupporting, setIsSupporting] = useState(false);
  const [supportPrice, setSupportPrice] = useState(0);
  const [showMaterials, setShowMaterials] = useState(false);
  const [materialList, setMaterialList] = useState<
    {
      itemID: number;
      materialName: string;
      price: number;
      size: { wid: number; hed: number; dep: number };
    }[]
  >([]);

  const basePrice = item.productAmount + item.objectAmount;
  const currentSupport = item.price - basePrice;

  const apF = (action: { quantity: number } | { remove: boolean }) => {
    updateCart({ productDetailID: item.productDetailID, action });
    funcUpdate();
  };

  const handleSupportClick = () => {
    setIsSupporting(true);
    setSupportPrice(currentSupport);
  };

  const handleSupportChange = async (val: number) => {
    setSupportPrice(val);
    if (val < 0) return;
  };

  const saveSupportPrice = async () => {
    if (supportPrice < 0) {
      alert('支援額は0円以上である必要があります');
      setSupportPrice(currentSupport);
      return;
    }
    const newTotal = basePrice + supportPrice;
    await updateCartPrice({
      productDetailID: item.productDetailID,
      newTotalPrice: newTotal,
    });
    funcUpdate();
  };

  const closeSupport = async () => {
    await updateCartPrice({
      productDetailID: item.productDetailID,
      newTotalPrice: basePrice,
    });
    setIsSupporting(false);
    setSupportPrice(0);
    funcUpdate();
  };

  const handleMaterialClick = async () => {
    if (showMaterials) {
      setShowMaterials(false);
      return;
    }
    const res = await getMaterialsField();
    if (res.data) {
      const transformedData = res.data.map(item => ({
        itemID: item.T_items.itemID,
        materialName: item.T_material.name,
        price: item.T_items.amount,
        size: {
          wid: Number(item.T_size.width),
          hed: Number(item.T_size.height),
          dep: Number(item.T_size.depth),
        },
      }));
      setMaterialList(transformedData);
      console.log(transformedData);
      setShowMaterials(true);
    }
  };

  const selectMaterial = async (newDetailID: number) => {
    await changeCartMaterial({
      productID: item.id,
      currentProductDetailID: item.productDetailID,
      newMaterial: newDetailID,
    });
    setShowMaterials(false);
    funcUpdate();
  };

  return (
    <>
      <div className="flex min-h-30 items-center justify-between gap-5 rounded-xl bg-[#F5F6F2] px-2 py-3 md:w-full lg:w-full">
        <div className="relative size-24 rounded-full">
          <Image
            src={item.image}
            alt={`${item.title}の画像`}
            fill
            className="rounded-full object-cover"
            unoptimized
          />
        </div>
        <div className="flex h-fit flex-col gap-1">
          <p className="max-w-52 truncate text-2xl text-black">{item.title}</p>
          <div className="relative">
            <div
              className="size-full cursor-pointer rounded-2xl bg-gray-400 p-2 text-[#F5F6F2] hover:bg-gray-500"
              onClick={handleMaterialClick}
            >
              <p className="flex items-start gap-2">{`素材:${item.material}`}</p>
              <div className="flex w-full gap-1">
                <p>{item.size.wid}</p>
                <X />
                <p>{item.size.hed}</p>
                <X />
                <p>{item.size.dep}</p>
              </div>
            </div>
            {/* Inline Material List */}
            {showMaterials && (
              <div className="ring-opacity-5 absolute top-full left-0 z-10 mt-1 max-h-60 w-80 overflow-y-auto rounded-lg bg-white p-2 shadow-lg ring-1 ring-black">
                {materialList.map((mat, k) => (
                  <button
                    key={k}
                    onClick={() => selectMaterial(mat.itemID)}
                    className={`flex w-full flex-col gap-1 rounded p-2 text-left text-sm ${
                      mat.materialName === item.material &&
                      Math.abs(Number(mat.size.wid) - item.size.wid) < 0.01 &&
                      Math.abs(Number(mat.size.hed) - item.size.hed) < 0.01 &&
                      Math.abs(Number(mat.size.dep) - item.size.dep) < 0.01
                        ? 'bg-amber-100 font-bold'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex justify-between">
                      <span>{mat.materialName}</span>
                      <span className="text-gray-600">
                        <JapaneseYen className="inline size-3" />
                        {mat.price}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Size: {mat.size.wid} x {mat.size.hed} x {mat.size.dep}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {item.userName !== 'offical' ? (
            isSupporting ? (
              <div className="flex items-center gap-2">
                <span>+</span>
                <input
                  type="number"
                  className="w-20 rounded border p-1"
                  value={supportPrice}
                  onChange={e => handleSupportChange(Number(e.target.value))}
                  onBlur={saveSupportPrice}
                  min={0}
                />
                {/* No Determine button */}
                <button
                  onClick={closeSupport}
                  className="rounded bg-gray-400 px-2 py-1 text-white"
                >
                  X
                </button>
              </div>
            ) : (
              <button
                onClick={handleSupportClick}
                className="mt-1 w-fit rounded-4xl bg-orange-400 px-2 py-1 text-center font-sans text-sm text-white hover:bg-orange-500"
              >
                クリエイターを支援
              </button>
            )
          ) : (
            <p className="w-36" />
          )}

          <div className="flex w-fit border-b-2 border-gray-400 px-2 pt-2 text-2xl font-medium text-black">
            <JapaneseYen />
            <p className="flex items-center">
              {basePrice}
              {currentSupport > 0 && (
                <span className="ml-1 text-base text-gray-600">
                  {` + ${currentSupport}`}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-center rounded-lg px-3 py-1 text-lg text-gray-700">
            <button
              onClick={() => apF({ quantity: -1 })}
              className={`px-2 text-xl ${item.amount === 1 ? 'cursor-not-allowed text-gray-400' : 'text-red-600 hover:text-red-800'}`}
              disabled={item.amount === 1}
            >
              -
            </button>
            <span className="mx-2 font-medium text-gray-800">
              {item.amount}
            </span>
            <button
              onClick={() => apF({ quantity: 1 })}
              className="px-2 text-xl text-black"
            >
              +
            </button>
          </div>
          <button
            className="mt-1 text-sm text-red-400 hover:text-red-600"
            onClick={() => apF({ remove: true })}
          >
            <Trash2 />
          </button>
        </div>
      </div>
    </>
  );
}
