'use client';
import { ItemViewPoint } from '@/app/lib/@ItemViewStyle/page';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';
import { useState } from 'react';

interface UserProfile {
    avatar: string;
    name: string;
    bio: string;
}
  
interface ProductItem {
    id: string;
    title: string;
    price: number;
    image: string;
}

const userData: UserProfile = {
    avatar: "/avatar.png",
    name: "アカウント名",
    bio: "紹介文"
};

const products: ProductItem[] = [
    { id: "1", title: "商品名1", price: 1200, image: "/p1.png" },
    { id: "2", title: "商品名2", price: 1300, image: "/p2.png" },
    { id: "3", title: "商品名3", price: 1400, image: "/p3.png" },
    { id: "4", title: "商品名4", price: 1500, image: "/p4.png" },
    { id: "5", title: "商品名5", price: 1600, image: "/p5.png" },
    { id: "6", title: "商品名6", price: 1700, image: "/p6.png" },
];

function ProfileHeader({ avatar, name, bio }: UserProfile) {
    return (
        <div className="flex flex-col items-center mt-0 mb-14">
        <img src={avatar}alt="avatar" className="w-24 h-24 rounded-full bg-gray-300 object-cover"/>
        <p className="mt-3 text-xl font-medium text-black">{name}</p>
        <p className="mt-1 text-gray-600 text-sm">{bio}</p>
        </div>
    );
}

type Item = Pick<ItemView, "title" | "image" | "price" | "userid" | "itemid">;

function ProductGrid({ items }: { items: ProductItem[] }) {
  const test :Item[]=[
    {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    }, {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    },
    {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    }, {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    },
    {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    }, {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    },
    {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    }, {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    },
    {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    }, {
      title: "string",
      image: "string",
      price: 500,
      userid: "string",
      itemid: "string",
    }
  ]
    return (
          <ItemViewPoint items={test}/>
    );
  }

export default function Home() {
  return (
    <MainNavgation>
        <div className="w-full h-auto bg-white">
        <ProfileHeader {...userData} />
        <ProductGrid items={products} />
    </div>
    </MainNavgation>
  );
}