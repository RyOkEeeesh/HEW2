"use client";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import { useEffect, useState } from "react";
import {
  getCart,
  getDeliveryCompanyServerAction,
  getLikeDeliveryServerAction,
  setLikeDeliveryServerAction,
} from "../cart/action";
import { ItemInfo } from "@/app/types/item";
import { useRouter } from "next/navigation";
import { SetCheckoutCart } from "./actions";
import { useForm } from "react-hook-form";
import { PaymentForm, paymentSchema } from "./schema";
import Image from "next/image";
import { Box, Flex, Text, Heading, Input, Button, Grid } from "@chakra-ui/react";

const paymentResolver = async (data: PaymentForm) => {
  const result = paymentSchema.safeParse(data);
  if (result.success) {
    return { values: result.data, errors: {} };
  }
  return {
    values: {},
    errors: result.error.issues.reduce(
      (allErrors: Record<string, any>, currentError) => ({
        ...allErrors,
        [currentError.path[0]]: {
          type: currentError.code,
          message: currentError.message,
        },
      }),
      {}
    ),
  };
};

export default function PaymentPage() {
  const [cartItems, setCartItems] = useState<ItemInfo[]>();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PaymentForm>({
    defaultValues: {
      postName: "",
      postNumber: "",
      phoneNumber: "",
      address: "",
    },
    resolver: paymentResolver,
  });

  useEffect(() => {
    getCart().then((result) => setCartItems(result));
  }, []);

  const onSubmit = async (data: PaymentForm) => {
    const result = await SetCheckoutCart(data);
    if (result && result.success) {
      alert("注文が完了しました！");
      router.push("/");
    } else {
      alert(result?.error || "注文処理に失敗しました。");
    }
  };

  return (
    <MainNavgation>
      <Flex boxSize="full" flexDir="column" alignItems="center" justify="center" py={10}>
        <Heading as="h1" mb={8} fontSize="3xl" fontWeight="bold" color="gray.800">お支払い</Heading>
        <Flex w="full" maxW="5xl" flexDir={{ base: "column", lg: "row" }} gap={10} px={5}>
          {/* Payment & Shipping Form */}
          <Box flex={1} borderRadius="xl" borderWidth={1} borderColor="gray.200" bg="white" p={8} boxShadow="sm">
            <Heading as="h2" mb={5} fontSize="xl" fontWeight="semibold" color="gray.700">
              配送先住所
            </Heading>
            <Grid mb={8} templateColumns="repeat(1, 1fr)" gap={4}>
              <Box>
                <Input
                  type="text"
                  placeholder="氏名"
                  w="full"
                  borderColor={errors.postName ? "red.500" : "inherit"}
                  {...register("postName")}
                />
                {errors.postName && (
                  <Text mt={1} fontSize="sm" color="red.500">
                    {errors.postName.message}
                  </Text>
                )}
              </Box>
              <Box>
                <Input
                  type="text"
                  placeholder="郵便番号"
                  w="full"
                  borderColor={errors.postNumber ? "red.500" : "inherit"}
                  {...register("postNumber")}
                />
                {errors.postNumber && (
                  <Text mt={1} fontSize="sm" color="red.500">
                    {errors.postNumber.message}
                  </Text>
                )}
              </Box>
              <Box>
                <Input
                  type="text"
                  placeholder="住所"
                  w="full"
                  borderColor={errors.address ? "red.500" : "inherit"}
                  {...register("address")}
                />
                {errors.address && (
                  <Text mt={1} fontSize="sm" color="red.500">
                    {errors.address.message}
                  </Text>
                )}
              </Box>
              <Box>
                <Input
                  type="text"
                  placeholder="電話番号"
                  w="full"
                  borderColor={errors.phoneNumber ? "red.500" : "inherit"}
                  {...register("phoneNumber")}
                />
                {errors.phoneNumber && (
                  <Text mt={1} fontSize="sm" color="red.500">
                    {errors.phoneNumber.message}
                  </Text>
                )}
              </Box>
            </Grid>

            <Heading as="h2" mb={5} fontSize="xl" fontWeight="semibold" color="gray.700">
              お支払い情報
            </Heading>
            <Grid templateColumns="repeat(1, 1fr)" gap={4}>
              <Input
                type="text"
                placeholder="カード番号"
                w="full"
              />
              <Flex gap={4}>
                <Input
                  type="text"
                  placeholder="有効期限 (MM/YY)"
                  flex={1}
                />
                <Input
                  type="text"
                  placeholder="CVC"
                  flex={1}
                />
              </Flex>
              <Input
                type="text"
                placeholder="カード名義人"
                w="full"
              />
            </Grid>
          </Box>

          {/* Order Summary */}
          <Box w={{ base: "full", lg: 96 }}>
            <CartSummary
              cartItems={cartItems}
              onPlaceOrder={handleSubmit(onSubmit)}
            />
          </Box>
        </Flex>
      </Flex>
    </MainNavgation>
  );
}

function CartSummary({
  cartItems,
  onPlaceOrder,
}: {
  cartItems: ItemInfo[] | undefined;
  onPlaceOrder: () => void;
}) {
  const subtotal =
    cartItems?.reduce((acc, item) => acc + item.price * item.amount, 0) || 0;
  const [delv, setdelv] = useState<
    {
      companyID: number;
      companyName: string | null;
      value: number | null;
    }[]
  >();
  const [delvSelect, setdelvSelect] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  useEffect(() => {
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
  }, []);
  useEffect(() => {
    const deliveryValue = delv?.[delvSelect]?.value || 0;
    setTotal(subtotal + deliveryValue);

    if (delv?.[delvSelect]) {
      setLikeDeliveryServerAction({ deliveryID: delv[delvSelect].companyID });
    }
  }, [delvSelect, cartItems, delv, subtotal]);

  return (
    <Box position="sticky" top={24} w="full" borderRadius="xl" borderWidth={1} borderColor="gray.200" bg="#F5F6F2" p={5} boxShadow="sm">
      <Heading as="h3" mb={4} fontSize="lg" fontWeight="bold" color="gray.800">注文内容</Heading>

      <Flex mb={6} flexDir="column" gap={4}>
        {cartItems?.map((item) => (
          <Flex
            key={item.productDetailID}
            gap={4} borderBottomWidth={1} borderColor="gray.200" pb={4} _last={{ borderBottomWidth: 0 }}
          >
            <Box position="relative" boxSize={16} flexShrink={0}>
              <Image
                src={item.image}
                alt={item.title}
                fill
                style={{ borderRadius: "0.375rem", objectFit: "cover" }}
                unoptimized
              />
            </Box>
            <Box flex={1}>
              <Text maxW={52} lineClamp={1} fontWeight="medium" color="gray.900" title={item.title}>
                {item.title}
              </Text>
              <Text fontSize="sm" color="gray.600">素材: {item.text}</Text>
              {item.size && (
                <Text fontSize="sm" color="gray.600">
                  サイズ: {item.size.wid}x{item.size.hed}x{item.size.dep}
                </Text>
              )}
              <Flex mt={1} justify="space-between">
                <Text fontSize="sm" color="gray.500">数量: {item.amount}</Text>
                <Text fontWeight="medium" color="gray.900">
                  ￥{item.price.toLocaleString()}
                </Text>
              </Flex>
            </Box>
          </Flex>
        ))}
      </Flex>

      <Flex mb={6} flexDir="column" gap={2} borderTopWidth={1} borderColor="gray.300" pt={4}>
        <Flex justify="space-between" color="gray.600">
          <Text as="span">小計</Text>
          <Text as="span">￥{subtotal}</Text>
        </Flex>
        <Flex justify="space-between" color="gray.600">
          <Text as="span">送料</Text>
          <Text as="span">{delv?.[delvSelect]?.companyName}</Text>
          <Text as="span">￥{delv?.[delvSelect]?.value}</Text>
        </Flex>
        <Box my={2} borderTopWidth={1} borderColor="gray.300"></Box>
        <Flex justify="space-between" fontSize="xl" fontWeight="bold" color="gray.900">
          <Text as="span">合計</Text>
          <Text as="span">￥{total}</Text>
        </Flex>
      </Flex>

      <Button
        onClick={onPlaceOrder}
        w="full" borderRadius="xl" bg="orange.400" py={6} fontWeight="bold" color="white" boxShadow="md" transition="background-color 0.2s" _hover={{ bg: "orange.500" }}
      >
        注文を確定する
      </Button>
    </Box>
  );
}
