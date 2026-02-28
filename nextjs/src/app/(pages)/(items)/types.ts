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
export interface addProd {
  userID: number;
  productID: number;
  itemID: number;
}
export interface Material {
  materialID: number;
  materialName: string;
  price: number;
  size: {
    wid: number;
    hed: number;
    dep: number;
  };
}
