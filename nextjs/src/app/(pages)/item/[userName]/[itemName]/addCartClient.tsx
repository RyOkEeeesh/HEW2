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
    }).then((res) => {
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
    <Flex w="fit-content" direction="column" gap={5}>
      <Flex>
        <JapaneseYen />
        <Text mb={3} fontSize="xl" fontWeight="bold" color="gray.900">
          {(item?.amount ?? 0) + (item?.material[material]?.amount ?? 0)}
        </Text>
      </Flex>
      <Flex w="fit-content" gap={2}>
        {item?.material.map((e, k) => (
          <Flex
            key={k}
            direction="column" minH={15} w={30} borderRadius="2xl" borderWidth={2} p={2} textAlign="center" borderColor={material == k ? 'yellow.400' : 'gray.500'}
            onClick={() => setMaterial(k)}
          >
            <Flex direction="column">
              <Text textAlign="start">{e.materialName}</Text>
              <Text> 高さ:{e.size.height}</Text>
              <Text>横幅:{e.size.width}</Text>
              <Text>奥行き:{e.size.depth}</Text>
            </Flex>
            <Flex w="full" justify="flex-end">
              <Text w="fit-content" borderBottomWidth={2} px={2}>{e.amount}円</Text>
            </Flex>
          </Flex>
        ))}
      </Flex>
      <Box
        as="button"
        onClick={() => click()}
        mb={3} borderRadius="full" bg="amber.400" px={8} py={2} fontSize="2xl" fontWeight="semibold" color="white" boxShadow="md" transition="all 0.2s" _hover={{ bg: 'amber.500' }}
      >
        カートに入れる
        {login ? (
          <Text as="span" display="block" fontSize="sm" color="red.400">ログインしてください</Text>
        ) : null}
      </Box>
    </Flex>
  );
}
