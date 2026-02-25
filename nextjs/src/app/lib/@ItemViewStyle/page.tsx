import { ItemView } from "@/app/types/item";
import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";
import LikeButton from "@/app/components/LikeButton";
import { Grid, Box, Text } from "@chakra-ui/react";

export default function ItemViewPoint({
  items,
  isExplanation = true,
  isValue = true,
  isTitle = true,
  userId,
  likedItems,
}: {
  items: ItemView[] | undefined;
  isExplanation?: boolean;
  isValue?: boolean;
  isTitle?: boolean;
  userId?: number;
  likedItems?: Set<number>;
}): ReactNode {
  if (items == null) return null;

  return (
    <Grid
      w="full"
      h="full"
      gridTemplateColumns="repeat(auto-fill, 250px)"
      alignItems="center"
      justifyContent="center"
      justifyItems="center"
      pr={4}
    >
      {items.map((item) => (
        <Box key={item.id} position="relative">
          <Box
            asChild
            display="flex"
            h="fit-content"
            w="52"
            flexDir="column"
            alignItems="center"
            justifyContent="center"
            pt={5}
          >
            <Link href={`/item/${item.userName}/${item.title}`}>
              <Box position="relative" w="full" aspectRatio="1">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  style={{ objectFit: 'cover' }}
                  unoptimized
                />
              </Box>
              <Box w="full" py="1px">
                {isTitle ? (
                  <Text w="fit-content" maxW="52" truncate fontSize="xl">
                    {item.title}
                  </Text>
                ) : null}
                {isExplanation ? (
                  <Text w="fit-content" maxW="52" truncate fontSize="xl">
                    {item.text}
                  </Text>
                ) : null}
                {isValue ? <Text>￥{item.price}</Text> : null}
              </Box>
            </Link>
          </Box>
          {userId && (
            <LikeButton
              productId={item.id}
              userId={userId}
              initialLiked={likedItems?.has(item.id) ?? false}
            />
          )}
        </Box>
      ))}
    </Grid>
  );
}
