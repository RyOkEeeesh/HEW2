import 'server-only';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { PiStarFill } from 'react-icons/pi';
import { FaStarHalf } from 'react-icons/fa';
import LeftImage from './ItemClient';
import { itemInfo } from './action';
import { DetailedItemInfo } from '@/app/types/item';
import AddCart from './addCartClient';
import ItemsLists from './listImtes';
import { getAuth } from '@/app/actions/user/utilities/authentication';
import { isFavorite } from '@/app/actions/itemActions/favorite';
import { Box, Flex, Text, Container } from '@chakra-ui/react';

type Props = {
  params: Promise<{
    userName: string;
    itemName: string;
  }>;
};

export default async function ItemPage({ params }: Props) {
  const p = await params;
  const userName = decodeURIComponent(p.userName);
  const itemName = decodeURIComponent(p.itemName);
  const item = await itemInfo({ userName, productName: itemName });
  const session = await getAuth();
  let isLiked = false;
  let userId: number | undefined = undefined;

  if (session.data && item) {
    userId = session.data;
    const likeStatus = await isFavorite(userId, item.productID);
    isLiked = likeStatus.liked;
  }

  return (
    <MainNavgation>
      <Flex
        justifyContent="center"
        alignItems="flex-start"
        gap={8}
        pt={10}
        maxW="container.xl"
        mx="auto"
        px={4}
      >
        {item ? (
          <LeftImage
            bottomImage={item.itemImage}
            title={item.title}
            user={{
              userImage: item.user.userImage,
              userName: item.user.userName,
            }}
            productId={item.productID}
            userId={userId}
            initialLiked={isLiked}
          />
        ) : null}
        <RightInfo item={item} />
      </Flex>
      <ItemsLists />
    </MainNavgation>
  );
}

function RightInfo({ item }: { item: DetailedItemInfo | null }) {
  return (
    <Box maxW={'80vh'} w="full">
      <Text mb={4} fontSize="2xl" fontWeight="bold" color="gray.900">
        {item?.title}
      </Text>
      <Tag tag={item?.tag ?? []} rating={item?.star ?? 0} />
      <AddCart item={item} />

      <Box
        mt={6}
        css={{ '& > *': { marginTop: '0.5rem', marginBottom: '0.5rem' } }}
        lineHeight="relaxed"
        color="gray.700"
      >
        <Text fontSize="lg" fontWeight="bold" color="gray.900">
          商品説明
        </Text>

        <Text
          css={{
            display: '-webkit-box',
            WebkitLineClamp: 6,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {item?.explanation}
        </Text>
      </Box>
    </Box>
  );
}

//  星の描画
function StarRating({ rating }: { rating: number }) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  const deStar = (num: number, color: string) =>
    [...Array(num)].map((_, i) => (
      <Box key={i} color={color} fontSize="xl">
        <PiStarFill />
      </Box>
    ));
  return (
    <Flex alignItems="center">
      {deStar(fullStars, 'yellow.400')}
      {hasHalfStar && (
        <Box as="span" position="relative">
          <Box fontSize="xl" color="gray.300">
            <PiStarFill />
          </Box>
          <Box
            position="absolute"
            top={0}
            zIndex={10}
            overflow="hidden"
            textIndent={0}
            fontSize="xl"
            color="yellow.400"
          >
            <FaStarHalf />
          </Box>
        </Box>
      )}
      {deStar(emptyStars, 'gray.300')}
    </Flex>
  );
}
const Tag = ({ tag, rating }: { tag: string[]; rating: number }) => {
  return (
    <Flex mb={4} wrap="wrap" alignItems="center" gap={4}>
      <StarRating rating={rating} />
      <Text as="span" fontSize="sm" color="gray.600">
        ({rating})
      </Text>
      <Flex wrap="wrap" alignItems="center" gap={2}>
        {tag.map((e, k) => (
          <Box
            as="span"
            key={k}
            borderRadius="full"
            bg="gray.300"
            px={2}
            py={1}
            fontSize="sm"
            fontWeight="medium"
            color="gray.800"
            boxShadow="sm"
          >
            {e}
          </Box>
        ))}
      </Flex>
    </Flex>
  );
};
