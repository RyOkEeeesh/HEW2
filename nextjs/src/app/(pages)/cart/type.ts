import { ItemView } from '@/app/types/item';

export interface ItemInfo extends ItemView {
  amount: number;
  userid: number;
  productDetailID: number;
  material: string;
  size: {
    wid: number;
    hed: number;
    dep: number;
  };
  productAmount: number;
  objectAmount: number;
}
export interface Material {
  itemID: number;
  materialName: string;
  price: number;
  size: {
    wid: number;
    hed: number;
    dep: number;
  };
}
export interface CartSummaryType {
  cartItems: ItemInfo[] | undefined;
  initialDeliveryCompanies:
    | {
        companyID: number;
        companyName: string | null;
        value: number | null;
      }[]
    | undefined;
  initialLikeDelivery: { like: number | null }[] | undefined;
}
