import { Material } from '../../../types';

export type ItemInfoType = {
  productID: number;
  title: string;
  explanation: string;
  tag: string[];
  amount: number;
  itemImage: string[];
  material: Material[];
  user: {
    userName: string;
    userImage: string;
  };
  star: number;
};
