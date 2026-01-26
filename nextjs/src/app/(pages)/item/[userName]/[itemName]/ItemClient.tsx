"use client";
import { Dispatch, SetStateAction, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import LikeButton from "@/app/components/LikeButton";
export default function LeftImage({
  bottomImage,
  title,
  user,
  productId,
  userId,
  initialLiked,
}: {
  bottomImage: string[];
  title: string;
  user: {
    userImage: string | null;
    userName: string;
  };
  productId: number;
  userId: number | undefined;
  initialLiked: boolean;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  return (
    <div>
      <TopImage
        image={bottomImage[currentIndex]}
        title={title}
        productId={productId}
        userId={userId}
        initialLiked={initialLiked}
      />
      {/* <BottmIcons
        bottomImage={bottomImage}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
      /> */}
      <User user={user} />
    </div>
  );
}
const TopImage = ({
  image,
  title,
  productId,
  userId,
  initialLiked,
}: {
  image: string;
  title: string;
  productId: number;
  userId: number | undefined;
  initialLiked: boolean;
}) => {
  return (
    <div className="relative flex w-96 flex-col items-center rounded-lg bg-white">
      <div className="relative flex size-96 items-center justify-center overflow-clip bg-white">
        <Image
          src={image}
          alt={title}
          fill
          className="object-contain"
          unoptimized
        />
      </div>
      {userId && (
        <LikeButton
          productId={productId}
          userId={userId}
          initialLiked={initialLiked}
          className="absolute right-2 bottom-2 z-10 p-2"
          iconSize="size-10"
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
  bottomImage: string[];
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
            className={`relative h-16 w-16 cursor-pointer overflow-hidden rounded-md border-2 transition-transform ${
              currentIndex === index
                ? "scale-105 border-yellow-400"
                : "border-gray-300 hover:scale-105"
            }`}
          >
            <Image
              src={src}
              alt={`サムネイル${index + 1}`}
              fill
              className="object-cover"
              unoptimized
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
        <div className="relative size-15">
          {user.userImage ? (
            <Image
              src={user.userImage}
              alt=""
              fill
              className="object-cover"
              unoptimized
            />
          ) : (
            <></>
          )}
        </div>
        <p className="text-gray-500">出品者: {user.userName}</p>
      </Link>
    </div>
  );
};
