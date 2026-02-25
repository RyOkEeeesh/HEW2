"use client";
import { useEffect, useState } from "react";
import {
  getDeliveryCompanyServerAction,
  getLikeDeliveryServerAction,
  setLikeDeliveryServerAction,
} from "./action";
import { ItemInfo } from "@/app/types/item";
import Link from "next/link";
import { Box, Flex, Text } from "@chakra-ui/react";

export function CartSummary({
  cartItems,
  initialDeliveryCompanies,
  initialLikeDelivery,
}: {
  cartItems: ItemInfo[] | undefined;
  initialDeliveryCompanies:
    | {
        companyID: number;
        companyName: string | null;
        value: number | null;
      }[]
    | undefined;
  initialLikeDelivery: { like: number | null }[] | undefined;
}) {
  const [delv, setdelv] = useState(initialDeliveryCompanies);
  const [delvSelect, setdelvSelect] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);

  useEffect(() => {
    if (!initialDeliveryCompanies) {
      getDeliveryCompanyServerAction().then(setdelv);
    }
  }, [initialDeliveryCompanies]);

  useEffect(() => {
    if (initialDeliveryCompanies && initialLikeDelivery) {
      const likedCompanyID = initialLikeDelivery?.[0]?.like;
      if (likedCompanyID != null) {
        const index = initialDeliveryCompanies?.findIndex(
          (d) => d.companyID === likedCompanyID,
        );
        if (index !== undefined && index !== -1) {
          setdelvSelect(index);
        }
      }
    } else if (!initialDeliveryCompanies || !initialLikeDelivery) {
      Promise.all([
        getDeliveryCompanyServerAction(),
        getLikeDeliveryServerAction(),
      ]).then(([deliveryCompanies, likeDelivery]) => {
        setdelv(deliveryCompanies);

        const likedCompanyID = likeDelivery?.[0]?.like;
        if (likedCompanyID != null) {
          const index = deliveryCompanies?.findIndex(
            (d) => d.companyID === likedCompanyID,
          );
          if (index !== undefined && index !== -1) {
            setdelvSelect(index);
          }
        }
      });
    }
  }, [initialDeliveryCompanies, initialLikeDelivery]);

  useEffect(() => {
    const subtotal =
      cartItems?.reduce((acc, item) => acc + item.price * item.amount, 0) || 0;
    const deliveryValue = delv?.[delvSelect]?.value || 0;
    setTotal(subtotal + deliveryValue);
  }, [delvSelect, cartItems, delv]);

  return (
    <Flex h="auto" minH={96} w={{ base: "full", lg: "80" }} direction="column" justify="space-between" borderRadius="xl" borderColor="gray.200" bg="#F5F6F2" boxShadow="sm" transition="all 0.3s" position={{ lg: "sticky" }} top={{ lg: 24 }}>
      <Flex direction="column" gap={2} px={5} pt={5}>
        <Text mb={2} fontSize="2xl" color="black">
          ￥ {total.toLocaleString()} 円
        </Text>
        <Flex alignItems="center" gap={2}>
          {delv?.map((e, k) => (
            <Box
              cursor="pointer" borderRadius="2xl" bg="orange.200" p={2}
              key={k}
              onClick={() => {
                setdelvSelect(k);
                setLikeDeliveryServerAction({ deliveryID: e.companyID });
              }}
            >
              <Text whiteSpace="nowrap">{e.companyName}</Text>
              <Text>{e.value}</Text>
            </Box>
          ))}
        </Flex>
        <Text mt={1} color="black">
          配送業者: {delv?.[delvSelect]?.companyName || "????"}
        </Text>
        <Text color="black">
          送料: ￥{delv?.[delvSelect]?.value || "????"}
        </Text>
        <Box mt={3}>
          <Text color="black">お届け先: </Text>
          <Text color="black">到着日: </Text>
        </Box>
      </Flex>

      <Box
        asChild
        display="block" w="full" borderRadius="xl" bg="orange.400" py={3} textAlign="center" fontWeight="medium" color="black" _hover={{ bg: "orange.500" }}
      >
        <Link href="/payment">お支払い</Link>
      </Box>
    </Flex>
  );
}
