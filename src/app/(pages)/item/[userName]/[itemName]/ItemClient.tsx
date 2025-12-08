"use client";
import { Dispatch, SetStateAction, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import Link from "next/link";
export default function LeftImage({
  bottomImage,
  title,
  user,
}: {
  bottomImage: string[] | null;
  title: string;
  user: {
    userImage: string | null;
    userName: string;
  };
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  return (
    <div>
      <TopImage
        image={bottomImage != null ? bottomImage[currentIndex] : undefined}
        title={title}
      />
      <BottmIcons
        bottomImage={bottomImage}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
      />
      <User user={user} />
    </div>
  );
}
const TopImage = ({
  image,
  title,
}: {
  image: string | undefined;
  title: string;
}) => {
  const [favorite, setFavorite] = useState(false);
  return (
    <div className="relative flex w-96 flex-col items-center rounded-lg bg-white">
      <div className="flex size-96 items-center justify-center overflow-clip bg-white">
        <img src={image} alt={title} className="h-full w-full object-contain" />
      </div>
      {favorite ? (
        <FaHeart
          onClick={() => setFavorite(false)}
          className="absolute right-2 bottom-2 size-10 cursor-pointer text-pink-400"
        />
      ) : (
        <FaRegHeart
          onClick={() => setFavorite(true)}
          className="absolute right-2 bottom-2 size-10 cursor-pointer text-black"
        />
      )}
    </div>
  );
};
const BottmIcons = ({
  bottomImage,
  currentIndex,
  setCurrentIndex,
}: {
  bottomImage: string[] | null;
  currentIndex: number;
  setCurrentIndex: Dispatch<SetStateAction<number>>;
}) => {
  const nextImage = () =>
    setCurrentIndex((prev) =>
      prev + 1 >= (bottomImage?.length ?? 0) ? 0 : prev + 1,
    );
  const prevImage = () =>
    setCurrentIndex((prev) =>
      prev - 1 < 0 ? (bottomImage?.length ?? 0) - 1 : prev - 1,
    );
  return bottomImage != null ? (
    <div className="flex w-full items-center justify-center gap-5">
      <ChevronLeft onClick={prevImage} className="size-10 text-gray-700" />
      <div className="flex justify-center gap-3">
        {bottomImage.map((src, index) => (
          <div
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-16 w-16 cursor-pointer overflow-hidden rounded-md border-2 transition-transform ${
              currentIndex === index
                ? "scale-105 border-yellow-400"
                : "border-gray-300 hover:scale-105"
            }`}
          >
            <img
              src={src}
              alt={`サムネイル${index + 1}`}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
      <ChevronRight onClick={nextImage} className="size-10 text-gray-700" />
    </div>
  ) : null;
};
const User = ({
  user,
}: {
  user: {
    userImage: string | null;
    userName: string;
  };
}) => {
  return (
    <div className="flex w-full items-center justify-center pt-5">
      <Link
        href={`/item/${user.userName}`}
        className="flex w-fit items-center justify-center gap-5 rounded-2xl bg-white px-5 py-1 drop-shadow-2xl"
      >
        <div className="size-15">
          <img
            src={user.userImage == null ? undefined : user.userImage}
            alt=""
            className="object-cover"
          />
        </div>
        <p className="text-gray-500">出品者: {user.userName}</p>
      </Link>
    </div>
  );
};
