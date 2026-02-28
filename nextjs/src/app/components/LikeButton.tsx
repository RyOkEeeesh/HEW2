'use client';

import { useState, useTransition } from 'react';
import { FaRegHeart, FaHeart } from 'react-icons/fa';
import { toggleFavorite } from '@/app/actions/itemActions/favorite';

type LikeButtonProps = {
  productId: number;
  userId: number;
  initialLiked: boolean;
  className?: string;
  iconSize?: string;
};

export default function LikeButton({
  productId,
  userId,
  initialLiked,
  className = 'absolute right-2 bottom-2 z-10 p-2',
  iconSize = 'size-6',
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [isPending, startTransition] = useTransition();

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent link navigation if inside a Link
    e.stopPropagation();

    // Optimistic update
    setLiked(!liked);
    console.log('LikeButton clicked', { userId, productId, newState: !liked });

    startTransition(async () => {
      const result = await toggleFavorite(userId, productId);
      console.log('toggleFavorite result', result);
      if (result.error) {
        // Revert on error
        setLiked(!liked);
        console.error(result.error);
      } else {
        setLiked(result.liked);
      }
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`${className} transition-transform hover:scale-110 active:scale-95`}
    >
      {liked ? (
        <FaHeart className={`${iconSize} text-pink-500 drop-shadow-sm`} />
      ) : (
        <FaRegHeart className={`${iconSize} text-gray-500 drop-shadow-sm hover:text-pink-400`} />
      )}
    </button>
  );
}
