"use client";
import { Dispatch, SetStateAction, useState } from "react";
import { FaRegHeart, FaHeart } from "react-icons/fa";
export function LeftImage({ bottomImage, title, user }: {
  bottomImage: string[] | null, title: string, user: {
    userImage: string | null,
    userName: string
  }
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  return (
    <div>
      <TopImage image={bottomImage != null ? bottomImage[currentIndex] : undefined} title={title} />
      <BottmIcons bottomImage={bottomImage} currentIndex={currentIndex} setCurrentIndex={setCurrentIndex} />
      <User user={user} />
    </div>
  );
}
const TopImage = ({ image, title }: { image: string | undefined, title: string }) => {
  const [favorite, setFavorite] = useState(false);
  return (
    <div className="flex flex-col items-center w-96 bg-white p-4 rounded-lg mt-10" >
      <div className="relative w-80 h-80 flex justify-center items-center overflow-hidden">
        <div className="flex justify-center items-center w-96 h-96 bg-white overflow-hidden object-contain">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-contain"
          />
        </div>
        {favorite ?
          <FaHeart onClick={() => setFavorite(false)} className="size-10 text-pink-400 absolute bottom-2 right-2 cursor-pointer" />
          :
          <FaRegHeart onClick={() => setFavorite(true)} className="size-10 text-black absolute bottom-2 right-2 cursor-pointer" />
        }
      </div>
    </div >

  );
}
const BottmIcons = ({ bottomImage, currentIndex, setCurrentIndex }: { bottomImage: string[] | null, currentIndex: number, setCurrentIndex: Dispatch<SetStateAction<number>> }) => {
  const nextImage = () => setCurrentIndex((prev) => (prev + 1) % (bottomImage != null ? bottomImage.length : 1));
  const prevImage = () =>
    setCurrentIndex((prev) => (prev - 1 + (bottomImage?.length ?? 0)) % (bottomImage?.length ?? 1));
  return (
    bottomImage != null ?
      <div className="flex items-center justify-center mt-4 w-full">
        {/* 矢印ボタン */}
        <button
          onClick={prevImage}
          className=" hover:bg-white text-gray-700 px-2 py-1 text-2xl"
        > ◀
        </button>

        <div className="flex justify-center gap-3 mt-4">
          {bottomImage.map((src, index) => (
            <div
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-16 h-16 border-2 rounded-md overflow-hidden cursor-pointer transition-transform ${currentIndex === index
                ? "border-yellow-400 scale-105"
                : "border-gray-300 hover:scale-105"
                }`}
            >
              <img
                src={src}
                alt={`サムネイル${index + 1}`}
                className="object-cover w-full h-full"
              />
            </div>
          ))}
        </div>

        <button onClick={nextImage}
          className=" text-gray-700 px-2 py-1  text-2xl"
        > ▶
        </button>
      </div>
      : null
  );
}
const User = ({ user }: {
  user: {
    userImage: string | null,
    userName: string
  }
}) => {
  return (
    <div className="w-full flex items-center justify-center gap-5">
      <div className="size-20"><img src={user.userImage == null ? undefined : user.userImage} alt="" className=" object-cover" /></div>
      <p className=" text-gray-500 ">出品者: {user.userName}</p>
    </div>
  );
}