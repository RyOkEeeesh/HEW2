'use client';

import {
  chengeProfile,
  getBuyHistory,
  info,
} from '@/app/actions/user/userInfo/action';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { JapaneseYen } from 'lucide-react';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProfileChange } from "@/app/types/user";
import { Box, Flex, Text, Input, Textarea, Button, Heading } from '@chakra-ui/react';

export default function Info() {
  const { data: session, status } = useSession();
  const [chAMI, setChAMI] = useState<ProfileChange>();

  return (
    <MainNavgation isLoginWindow={true}>
      {status === 'authenticated' ? (
        <Box w="full" bg="gray.100" px={4} py={8} className="nv">
          <Box mx="auto" maxW="2xl" borderRadius="lg" bg="white" boxShadow="sm">
            <Prof
              session={session}
              status={status}
              setChAMI={setChAMI}
              chAMI={chAMI}
            />
            <Pref />
            <Paym />
            <Hist session={session} status={status} />
          </Box>
        </Box>
      ) : (
        <></>
      )}
    </MainNavgation>
  );
}

function Prof({
  session,
  status,
  setChAMI,
  chAMI,
}: {
  session: Session;
  status: string;
  setChAMI: Dispatch<SetStateAction<ProfileChange | undefined>>;
  chAMI: ProfileChange | undefined;
}) {
  const router = useRouter();
  const [image, setImage] = useState<string | undefined>();
  const [intr, setIntr] = useState<{
    p: string | undefined;
    d: string | undefined;
  }>();
  const [user, setUser] = useState<string | null | undefined>();
  const [emal, setEmal] = useState<string | null | undefined>();

  useEffect(() => {
    if (status === 'authenticated') {
      setUser(session.user?.name ?? '??');
      setEmal(session.user?.email ?? '??');

      info().then(result => {
        if (!result) return;
        if (result.avatar) setImage(result.avatar);
        if (result.nickName) setUser(result.nickName);
        if (result.email) setEmal(result.email);
        const introText = result.introduction || '';
        setIntr({ p: introText, d: introText });
      });
    }
  }, [status, session.user?.name, session.user?.email]);

  const submit = async () => {
    const updates: { user?: string; mail?: string; intrd?: string } = {};

    // Always send current input values if they exist
    if (user) updates.user = user;
    if (emal) updates.mail = emal;
    if (intr?.d !== undefined) updates.intrd = intr.d;

    if (Object.keys(updates).length > 0) {
      const result = await chengeProfile(updates);
      if (result && result.success === false) {
        alert('更新に失敗しました: ' + result.error);
      }
      router.refresh();
      setChAMI(undefined);
    }
  };

  return (
    <Flex alignItems="flex-start" gap={4} borderBottomWidth={1} borderColor="gray.200" p={6}>
      <Box position="relative" boxSize={16} flexShrink={0} overflow="hidden" borderRadius="full" bg="gray.300">
        {image ? (
          <Image
            src={image}
            alt="アバター"
            fill
            style={{ objectFit: 'cover', objectPosition: 'center' }}
            unoptimized
          />
        ) : (
          <></>
        )}
      </Box>
      <Box flex={1}>
        <Box>
          <Box mb={1} fontSize="sm" color="gray.600">アカウント名</Box>
          {chAMI?.NMI ? (
            <Input
              type="text"
              value={user || ''}
              onChange={e => setUser(e.target.value)}
              w="full"
            />
          ) : (
            <Box fontWeight="medium">{user || session?.user?.name}</Box>
          )}
        </Box>
        <Box mb={3}>
          <Box mb={1} fontSize="sm" color="gray.600">メールアドレス</Box>
          {chAMI?.NMI ? (
            <Input
              type="email"
              value={emal || ''}
              onChange={e => setEmal(e.target.value)}
              w="full"
            />
          ) : (
            <Box color="gray.800">{emal || session?.user?.email}</Box>
          )}
        </Box>
        <Box>
          <Box mb={1} fontSize="sm" color="gray.600">自己紹介</Box>
          {chAMI?.NMI ? (
            <Textarea
              value={intr?.d || ''}
              onChange={e =>
                setIntr(prev => {
                  if (!prev) return { p: undefined, d: e.target.value };
                  return { ...prev, d: e.target.value };
                })
              }
              w="full"
            />
          ) : (
            <Box color="gray.800">
              {intr?.d || '自己紹介文がここに表示されます'}
            </Box>
          )}
        </Box>
      </Box>

      {chAMI?.NMI == true ? (
        <Button
          onClick={submit}
          bg="gray.50" color="#FF6868" size="sm" css={{ filter: "drop-shadow(0 20px 13px rgba(0,0,0,0.03)) drop-shadow(0 8px 5px rgba(0,0,0,0.08))" }}
        >
          完了
        </Button>
      ) : null}
      <Button
        bg="gray.200" size="sm" transition="colors 0.2s" _hover={{ bg: 'gray.300' }}
        onClick={() =>
          setChAMI(prev => ({
            NMI: prev?.NMI ? false : true,
            pref: null,
            paym: null,
          }))
        }
      >
        {chAMI?.NMI == true ? 'キャンセル' : '変更'}
      </Button>
    </Flex>
  );
}
function Pref() {
  return (
    <Flex alignItems="center" gap={4} borderBottomWidth={1} borderColor="gray.200" p={6}>
      <Box flex={1}>
        <Box mb={2} fontSize="sm" fontWeight="medium">住所</Box>
        <Box color="gray.600">〒000-0001　東京都千代区</Box>
      </Box>
      <Button bg="gray.200" size="sm" transition="colors 0.2s" _hover={{ bg: 'gray.300' }}>
        変更
      </Button>
    </Flex>
  );
}
function Paym() {
  return (
    <Flex alignItems="center" gap={4} borderBottomWidth={1} borderColor="gray.200" p={6}>
      <Box flex={1}>
        <Box mb={2} fontSize="sm" fontWeight="medium">支払方法</Box>
        <Box color="gray.600">************</Box>
      </Box>
      <Button bg="gray.200" size="sm" transition="colors 0.2s" _hover={{ bg: 'gray.300' }}>
        変更
      </Button>
    </Flex>
  );
}
function Hist({ status }: { session: Session; status: string }) {
  const [his, setHis] = useState<
    | {
        img: string;
        salesID: number;
        saleDate: string | null;
        status: string;
        deliveryID: string;
        deliveryCompany: string | null;
        totalAmount: number;
      }[]
    | null
  >();
  useEffect(() => {
    if (status === 'authenticated')
      getBuyHistory(0, 5).then(result => {
        setHis(result);
      });
  }, [status]);

  return (
    <Box p={6}>
      <Heading as="h2" mb={4} fontSize="lg" fontWeight="bold">注文履歴</Heading>

      <Flex flexDir="column" gap={4}>
        {his?.map((order, key) => (
          <Flex
            asChild
            key={key}
            cursor="pointer" gap={4} borderRadius="md" borderWidth={1} borderColor="gray.200" p={4} transition="colors 0.2s" _hover={{ bg: 'gray.50' }}
          >
            <Link href={`/history/${order.deliveryID}`}>
              {/* 商品画像プレースホルダー */}
              <Box position="relative" boxSize={20} flexShrink={0} borderRadius="md" bg="gray.300">
                <Image
                  fill
                  style={{ objectFit: 'contain' }}
                  src={order.img}
                  alt=""
                  unoptimized
                />
              </Box>

              {/* 注文情報 */}
              <Box flex={1}>
                <Flex mb={2} gap={5} fontSize="sm" color="gray.600">
                  <Text as="p">{order.saleDate}</Text>
                  <Text as="p">注文ID:{order.deliveryID}</Text>
                </Flex>
                <Box mb={1} fontWeight="medium">{order.status}</Box>
                <Box fontWeight="medium">{order.deliveryCompany}</Box>
                <Flex alignItems="flex-end" color="gray.600">
                  <JapaneseYen />
                  {order.totalAmount}
                </Flex>
              </Box>
            </Link>
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}
