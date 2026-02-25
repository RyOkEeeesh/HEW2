'use client';
import { signOut } from 'next-auth/react';
import { ChartNoAxesGantt, Heart, ShieldUser, SquarePen } from 'lucide-react';
import { PiSparkleFill } from 'react-icons/pi';
import Link from 'next/link';
import { Box, Button, Flex, Text, VStack } from '@chakra-ui/react';

const menuItems = [
  { href: '/userInfo', icon: <ShieldUser strokeWidth={3} />, label: 'ユーザー情報' },
  { href: '/history', icon: <ChartNoAxesGantt strokeWidth={3} />, label: '注文履歴' },
  { href: '/like', icon: <Heart strokeWidth={3} />, label: 'お気に入り' },
  { href: '/customize', icon: <PiSparkleFill />, label: 'カスタムマンホール' },
  { href: '/listing', icon: <SquarePen strokeWidth={3} />, label: '出品' },
];

export default function HoverMenu() {
  return (
    <Box
      position="absolute"
      top="calc(100% + 8px)"
      right="0"
      zIndex={1000}
      bg="white"
      borderRadius="md"
      boxShadow="md"
      minW="220px"
    >
      <VStack align="stretch" py={3} px={2} gap={3}>
        {menuItems.map(item => (
          <Box key={item.href}>
            <Link href={item.href}>
              <Flex align="center" gap={3}>
                {item.icon}
                <Text>{item.label}</Text>
              </Flex>
            </Link>
          </Box>
        ))}

        <hr className="my-2" />

        <Button
          onClick={() => signOut()}
          className="flex w-full items-center gap-3 px-4 py-2 text-left text-[#FF6868] transition-colors hover:bg-gray-100"
        >
          ログアウト
        </Button>
      </VStack>
    </Box>
  );
}
