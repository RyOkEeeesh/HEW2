"use client";

import { getItemServerAction } from "@/app/actions/itemActions/getItemServerAction";
import ItemViewPoint from "@/app/lib/@ItemViewStyle/page";
import { useEffect, useState } from "react";
import { ItemView } from "@/app/types/item";
import { getProfile } from "./actions";
import { UserProfile } from "@/app/types/user";
import Image from "next/image";
import { Box, Flex, Text } from "@chakra-ui/react";

function ProfileHeader({ data }: { data: UserProfile | undefined }) {
  return (
    <Flex mt={0} mb={14} direction="column" alignItems="center">
      {data ? (
        <Box position="relative" boxSize="24" flexShrink={0} overflow="hidden" borderRadius="full" bg="gray.300">
          <Image
            src={data.avatar}
            alt="avatar"
            fill
            style={{ objectFit: 'cover' }}
            unoptimized
          />
        </Box>
      ) : (
        <Box boxSize="24" borderRadius="full" bg="gray.300"></Box>
      )}

      <Text mt={3} fontSize="xl" fontWeight="medium" color="black">{data?.name}</Text>
      <Text mt={1} fontSize="sm" color="gray.600">{data?.bio}</Text>
    </Flex>
  );
}

export default function ClientRendering({ userName }: { userName: string }) {
  const [view, setView] = useState<ItemView[] | undefined>();
  const [data, setdata] = useState<UserProfile | undefined>();
  useEffect(() => {
    const t = async () => {
      const [GISA, GP] = await Promise.all([
        getItemServerAction(`@${userName}`, true),
        getProfile({ userName: userName }),
      ]);
      setView(GISA);
      setdata(GP);
    };
    t();
  }, [userName]);
  return (
    <Box h="auto" w="full" bg="white">
      <ProfileHeader data={data} />
      <ItemViewPoint items={view} />
    </Box>
  );
}
