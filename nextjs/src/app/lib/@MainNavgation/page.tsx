'use client';
import Link from 'next/link';

import { Suspense, useState, useEffect, useRef } from 'react';
import { ShoppingCart } from 'lucide-react';
import SignInWindow from '../@logInWindow/page';
import { useSession } from 'next-auth/react';
import HoverMenu from './hoverMenu';
import { getAvatarAndAuth } from '@/app/actions/user/utilities/getavator';
import SearchInput from './SearchInput';
import Image from 'next/image';
import { Box, Flex, Text } from '@chakra-ui/react';

export default function MainNavgation({
  children,
  isLoginWindow = false,
  onSearch,
  IsSearch = true,
}: {
  children: React.ReactNode;
  isLoginWindow?: boolean;
  onSearch?: (query: string) => void;
  IsSearch?: boolean;
}) {
  const [isHover, setIsHover] = useState(false);
  const [loginBtn, setloginBtn] = useState(isLoginWindow);
  const { status } = useSession();
  const [image, setImage] = useState<string | undefined>();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsHover(true);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setIsHover(false);
    }, 500); // 0.5秒後に閉じる
  };
  useEffect(() => {
    if (status === 'unauthenticated' && isLoginWindow) {
      setloginBtn(true);
    }
    if (status === 'authenticated') {
      setloginBtn(false);
      getAvatarAndAuth().then(async (result) => {
        if (result) {
          setImage(result);
          return;
        }
      });
    }
  }, [status]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  return (
    <Box position="relative" boxSize="full">
      <Flex h="20" w="full" alignItems="center" justifyContent="space-between" bg="#9B9B9B" p={2} px={10}>
        <Flex asChild alignItems="center" gap={2}>
          <Link href="/">
            <Text w="fit-content" textAlign="center" whiteSpace="nowrap" color="white">マンホール</Text>
            <Box className="logo" boxSize="15" />
          </Link>
        </Flex>
        <Suspense
          fallback={
            <Box h="50%" w="50%" animation="pulse" borderRadius="2xl" bg="whiteAlpha.200" />
          }
        >
          {IsSearch ? <SearchInput onSearch={onSearch} /> : null}
        </Suspense>
        <Flex alignItems="center" justifyContent="center" gap={5}>
          <Link href="/cart">
            <ShoppingCart
              size={40}
              strokeWidth="1.25px"
              color="white"
            ></ShoppingCart>
          </Link>
          {status === 'authenticated' ? (
            <Box
              position="relative"
              onMouseLeave={handleMouseLeave}
              onMouseEnter={handleMouseEnter}
            >
              {image ? (
                <Box position="relative" boxSize="10" overflow="hidden" borderRadius="full">
                  <Image
                    src={image}
                    alt=""
                    fill
                    style={{ objectFit: 'cover' }}
                    unoptimized
                  />
                </Box>
              ) : (
                <></>
              )}

              {isHover ? <HoverMenu /> : null}
            </Box>
          ) : (
            <Box as="button" color="white" onClick={() => setloginBtn(true)}>
              ログイン
            </Box>
          )}
        </Flex>
      </Flex>
      <Box as="main">{children}</Box>
      {loginBtn ? <SignInWindow isClose={setloginBtn} /> : null}
    </Box>
  );
}
