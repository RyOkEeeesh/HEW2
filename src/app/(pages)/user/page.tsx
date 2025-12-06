'use client';
import { ItemViewPoint } from '@/app/lib/@ItemViewStyle/page';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';

interface UserProfile {
  avatar: string;
  name: string;
  bio: string;
}



const userData: UserProfile = {
  avatar: "/avatar.png",
  name: "アカウント名",
  bio: "紹介文"
};


type Item = Pick<ItemView, "title" | "image" | "price" | "userid" | "itemid">;

const test: Item[] = [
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



function ProfileHeader({ avatar, name, bio }: UserProfile) {
  return (
    <div className="flex flex-col items-center mt-0 mb-14">
      <img src={avatar} alt="avatar" className="w-24 h-24 rounded-full bg-gray-300 object-cover" />
      <p className="mt-3 text-xl font-medium text-black">{name}</p>
      <p className="mt-1 text-gray-600 text-sm">{bio}</p>
    </div>
  );
}
export default function Home() {
  return (
    <MainNavgation>
      <div className="w-full h-auto bg-white">
        <ProfileHeader {...userData} />
        <ItemViewPoint items={test} />
      </div>
    </MainNavgation>
  );
}

