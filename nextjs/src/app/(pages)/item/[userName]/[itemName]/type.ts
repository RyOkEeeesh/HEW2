export type ItemInfoType = {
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
