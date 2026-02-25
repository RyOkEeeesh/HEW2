'use client';
import { Dispatch, SetStateAction, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import LikeButton from '@/app/components/LikeButton';
import { Box, Flex, Text, Container } from '@chakra-ui/react';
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
  return (
    <Box w={'fit-content'} display="flex" flexDirection="column" alignItems="center">
      <TopImage
        image={bottomImage[0]}
        title={title}
        productId={productId}
        userId={userId}
        initialLiked={initialLiked}
      />
      <User user={user} />
    </Box>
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
    <Flex
      position="relative"
      w="full"
      maxW="md"
      flexDir="column"
      alignItems="center"
      borderRadius="2xl"
      shadow="sm"
      bg="white"
      rounded={'full'}
      p={4}
    >
      <Flex
        position="relative"
        rounded={'full'}
        w="full"
        aspectRatio={1}
        borderRadius="xl"
        overflow="hidden"
        bg="gray.50"
      >
        <Image src={image} alt={title} fill className="rounded-full object-contain" unoptimized />
      </Flex>
      {userId && (
        <LikeButton
          productId={productId}
          userId={userId}
          initialLiked={initialLiked}
          className="absolute right-2 bottom-2 z-10 p-2"
          iconSize="size-10"
        />
      )}
    </Flex>
  );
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
    <Flex w="full" alignItems="center" justify="center" pt={5}>
      <Flex
        asChild
        w="fit-content"
        alignItems="center"
        justify="center"
        gap={5}
        borderRadius="2xl"
        bg="white"
        px={5}
        py={2}
        shadow="sm"
        transition="all 0.2s"
        _hover={{ shadow: 'md', transform: 'translateY(-2px)' }}
      >
        <Link href={`/item/${user.userName}`}>
          <Box position="relative" boxSize={12} overflow="hidden" borderRadius="full" bg="gray.200">
            {user.userImage ? (
              <Image src={user.userImage} alt="" fill style={{ objectFit: 'cover' }} unoptimized />
            ) : (
              <></>
            )}
          </Box>
          <Text color="gray.500">出品者: {user.userName}</Text>
        </Link>
      </Flex>
    </Flex>
  );
};
