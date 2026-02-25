'use client';
import { redirect } from 'next/navigation';
import { addCartServerAction } from './action';
import { DetailedItemInfo } from '@/app/types/item';
import { useState } from 'react';
import { JapaneseYen } from 'lucide-react';
import { Box, Flex, Text } from '@chakra-ui/react';

export default function AddCart({ item }: { item: DetailedItemInfo | null }) {
  const [material, setMaterial] = useState(0);
  const [login, setLogin] = useState<boolean>(false);
  const click = async () => {
    setLogin(false);
    if (item == null) return;
    // 最初の利用可能なitemIDを取得
    if (!item.material || item.material.length === 0) {
      console.error('利用可能なアイテムがありません');
      return;
    }
    await addCartServerAction({
      userName: item.user.userName,
      productName: item.title,
      itemID: item.material[material].materialID,
    }).then(res => {
      if (res == null) {
        setLogin(true);
        return;
      }
      if (res == 200) {
        redirect('/cart');
      }
    });
  };
  return (
    <Flex w="90%" direction="column" gap={5}>
      <Flex>
        <JapaneseYen />
        <Text mb={3} fontSize="xl" fontWeight="bold" color="gray.900">
          {(item?.amount ?? 0) + (item?.material[material]?.amount ?? 0)}
        </Text>
      </Flex>
      <Flex w="full" wrap="wrap" gap={3}>
        {item?.material.map((e, k) => (
          <Flex
            key={k}
            direction="column"
            minH={15}
            minW="130px"
            w="fit-content"
            borderRadius="xl"
            borderWidth={2}
            p={3}
            textAlign="center"
            borderColor={material == k ? 'yellow.400' : 'gray.200'}
            bg={material == k ? 'orange.50' : 'white'}
            cursor="pointer"
            transition="all 0.2s"
            _hover={{ borderColor: 'yellow.400', shadow: 'sm', transform: 'translateY(-2px)' }}
            onClick={() => setMaterial(k)}
          >
            <Flex direction="column" gap={1} fontSize="sm">
              <Text textAlign="start" fontWeight="bold" color="gray.800">
                {e.materialName}
              </Text>
              <Text color="gray.600">
                高さ: {e.size.height} / 横幅: {e.size.width} / 奥行: {e.size.depth}
              </Text>
            </Flex>
            <Flex w="full" justify="flex-end" mt={2}>
              <Text w="fit-content" fontWeight="semibold" color="orange.600">
                +{e.amount}円
              </Text>
            </Flex>
          </Flex>
        ))}
      </Flex>
      <Box
        as="button"
        onClick={() => click()}
        mb={3}
        borderRadius="full"
        bg="orange.400"
        px={8}
        py={3}
        fontSize="xl"
        fontWeight="bold"
        color="white"
        boxShadow="md"
        transition="all 0.2s"
        _hover={{ bg: 'orange.500', transform: 'translateY(-2px)' }}
      >
        カートに入れる
        {login ? (
          <Text as="span" display="block" fontSize="sm" color="red.400">
            ログインしてください
          </Text>
        ) : null}
      </Box>
    </Flex>
  );
}
