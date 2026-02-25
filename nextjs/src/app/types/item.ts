export type ItemView = {
  id: number;
  title: string;
  userName: string;
  text: string;
  image: string;
  price: number;
};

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

export type DetailedItemInfo = {
  productID: number;
  title: string;
  explanation: string;
  tag: string[];
  amount: number;
  itemImage: string[];
  material: {
    materialID: number;
    size: {
      width: number;
      height: number;
      depth: number;
    };
    materialName: string;
    amount: number;
    stock: number;
  }[];
  user: {
    userName: string;
    userImage: string;
  };
  star: number;
};
