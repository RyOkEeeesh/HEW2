'use client';
import Image from 'next/image';
import ItemViewPoint from '@/app/lib/@ItemViewStyle/page';
import MainNavgation from '@/app/lib/@MainNavgation/page';
import { ItemView } from '@/app/types/item';
import { JapaneseYen, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { CartSummary } from './CartSummary';
import {
  changeCartMaterial,
  getCart,
  getMaterialsField,
  updateCart,
  updateCartPrice,
} from './action';
import { ItemInfo } from '@/app/types/item';
import { Box, Flex, Text } from '@chakra-ui/react';

export default function CartClient({
  initialCartItems,
  initialRecommendations,
  initialDeliveryCompanies,
  initialLikeDelivery,
}: {
  initialCartItems: ItemInfo[] | undefined;
  initialRecommendations: ItemView[] | undefined;
  initialDeliveryCompanies:
    | {
        companyID: number;
        companyName: string | null;
        value: number | null;
      }[]
    | undefined;
  initialLikeDelivery: { like: number | null }[] | undefined;
}) {
  const [cartItems, setCartItems] = useState<ItemInfo[] | undefined>(
    initialCartItems,
  );
  const [item] = useState<ItemView[] | undefined>(initialRecommendations);

  const updateC = () => {
    getCart().then(result => {
      setCartItems(result);
    });
  };

  const optimisticQuantityChange = (productDetailID: number, action: { quantity: number } | { remove: boolean }) => {
    if ('quantity' in action) {
      setCartItems(prev => prev?.map(i => 
        i.productDetailID === productDetailID 
          ? { ...i, amount: Math.max(1, i.amount + action.quantity) } 
          : i
      ));
    } else if ('remove' in action && action.remove) {
      setCartItems(prev => prev?.filter(i => i.productDetailID !== productDetailID));
    }
  };

  return (
    <MainNavgation isLoginWindow={true}>
      <Flex direction="column" alignItems="center" pt={10} className="nv">
        <Flex w="full" direction={{ base: "column", lg: "row" }} alignItems={{ base: "center", lg: "flex-start" }} justifyContent="center" gap={10}>
          <Flex h="full" w={{ base: "full", lg: "auto" }} direction="column" gap={5} borderRadius="lg">
            {cartItems?.length ? (
              cartItems.map((item, i) => (
                <ItemList key={i} item={item} funcUpdate={updateC} optimisticQuantityChange={optimisticQuantityChange} />
              ))
            ) : (
              <Flex h="full" w="full" direction="column" alignItems="center" justifyContent="center">
                <Text fontSize="2xl">カートには何も入っていません</Text>
              </Flex>
            )}
          </Flex>
          <CartSummary
            cartItems={cartItems}
            initialDeliveryCompanies={initialDeliveryCompanies}
            initialLikeDelivery={initialLikeDelivery}
          />
        </Flex>

        <Box mx={5} mt={8} w="65%" borderRadius="xl" borderWidth={0} bg="white" p={4}>
          <Text as="h2" mb={3} fontSize="2xl" fontWeight="semibold" color="black">おすすめ</Text>

          <Box mb={5} h={1} w="full" bg="amber.300"></Box>

          <ItemViewPoint items={item} isValue={false} isExplanation={false} />
        </Box>
      </Flex>
    </MainNavgation>
  );
}

function ItemList({
  item,
  funcUpdate,
  optimisticQuantityChange,
}: {
  item: ItemInfo;
  funcUpdate: () => void;
  optimisticQuantityChange?: (productDetailID: number, action: { quantity: number } | { remove: boolean }) => void;
}) {
  const [isSupporting, setIsSupporting] = useState(false);
  const [supportPrice, setSupportPrice] = useState(0);
  const [showMaterials, setShowMaterials] = useState(false);
  const [materialList, setMaterialList] = useState<
    {
      itemID: number;
      materialName: string;
      price: number;
      size: { wid: number; hed: number; dep: number };
    }[]
  >([]);

  const basePrice = item.productAmount + item.objectAmount;
  const currentSupport = item.price - basePrice;

  const apF = async (action: { quantity: number } | { remove: boolean }) => {
    if (optimisticQuantityChange) {
      optimisticQuantityChange(item.productDetailID, action);
    }
    await updateCart({ productDetailID: item.productDetailID, action });
    funcUpdate();
  };

  const handleSupportClick = () => {
    setIsSupporting(true);
    setSupportPrice(currentSupport);
  };

  const handleSupportChange = async (val: number) => {
    setSupportPrice(val);
    if (val < 0) return;
  };

  const saveSupportPrice = async () => {
    if (supportPrice < 0) {
      alert('支援額は0円以上である必要があります');
      setSupportPrice(currentSupport);
      return;
    }
    const newTotal = basePrice + supportPrice;
    await updateCartPrice({
      productDetailID: item.productDetailID,
      newTotalPrice: newTotal,
    });
    funcUpdate();
  };

  const closeSupport = async () => {
    await updateCartPrice({
      productDetailID: item.productDetailID,
      newTotalPrice: basePrice,
    });
    setIsSupporting(false);
    setSupportPrice(0);
    funcUpdate();
  };

  const handleMaterialClick = async () => {
    if (showMaterials) {
      setShowMaterials(false);
      return;
    }
    const res = await getMaterialsField();
    if (res.data) {
      const transformedData = res.data.map(item => ({
        itemID: item.T_items.itemID,
        materialName: item.T_material.name,
        price: item.T_items.amount,
        size: {
          wid: Number(item.T_size.width),
          hed: Number(item.T_size.height),
          dep: Number(item.T_size.depth),
        },
      }));
      setMaterialList(transformedData);
      console.log(transformedData);
      setShowMaterials(true);
    }
  };

  const selectMaterial = async (newDetailID: number) => {
    await changeCartMaterial({
      productID: item.id,
      currentProductDetailID: item.productDetailID,
      newMaterial: newDetailID,
    });
    setShowMaterials(false);
    funcUpdate();
  };

  return (
    <>
      <Flex minH={30} alignItems="center" justifyContent="space-between" gap={5} borderRadius="xl" bg="#F5F6F2" px={2} py={3} w={{ md: "full", lg: "full" }}>
        <Box position="relative" boxSize="24" borderRadius="full">
          <Image
            src={item.image}
            alt={`${item.title}の画像`}
            fill
            className="rounded-full"
            style={{ objectFit: 'cover' }}
            unoptimized
          />
        </Box>
        <Flex h="fit-content" flexDir="column" gap={1}>
          <Text maxW="52" truncate fontSize="2xl" color="black">{item.title}</Text>
          <Box position="relative">
            <Box
              boxSize="full" cursor="pointer" borderRadius="2xl" bg="gray.400" p={2} color="#F5F6F2" _hover={{ bg: "gray.500" }}
              onClick={handleMaterialClick}
            >
              <Flex alignItems="flex-start" gap={2}>{`素材:${item.material}`}</Flex>
              <Flex w="full" gap={1}>
                <Text>{item.size.wid}</Text>
                <X />
                <Text>{item.size.hed}</Text>
                <X />
                <Text>{item.size.dep}</Text>
              </Flex>
            </Box>
            {/* Inline Material List */}
            {showMaterials && (
              <Box position="absolute" top="100%" left={0} zIndex={10} mt={1} maxH="60" w="80" overflowY="auto" borderRadius="lg" bg="white" p={2} boxShadow="lg" ring={1} ringColor="black" outlineColor="black" outlineWidth={1} outlineStyle={"solid"}>
                {materialList.map((mat, k) => (
                  <Box
                    as="button"
                    key={k}
                    onClick={() => selectMaterial(mat.itemID)}
                    display="flex" w="full" flexDir="column" gap={1} borderRadius="md" p={2} textAlign="left" fontSize="sm"
                    bg={
                      mat.materialName === item.material &&
                      Math.abs(Number(mat.size.wid) - item.size.wid) < 0.01 &&
                      Math.abs(Number(mat.size.hed) - item.size.hed) < 0.01 &&
                      Math.abs(Number(mat.size.dep) - item.size.dep) < 0.01
                        ? 'amber.100'
                        : 'transparent'
                    }
                    fontWeight={
                      mat.materialName === item.material &&
                      Math.abs(Number(mat.size.wid) - item.size.wid) < 0.01 &&
                      Math.abs(Number(mat.size.hed) - item.size.hed) < 0.01 &&
                      Math.abs(Number(mat.size.dep) - item.size.dep) < 0.01
                        ? 'bold'
                        : 'normal'
                    }
                    _hover={{ bg: 'gray.100' }}
                  >
                    <Flex justifyContent="space-between" w="full">
                      <Text>{mat.materialName}</Text>
                      <Text color="gray.600">
                        <JapaneseYen className="inline size-3" />
                        {mat.price}
                      </Text>
                    </Flex>
                    <Text fontSize="xs" color="gray.500">
                      Size: {mat.size.wid} x {mat.size.hed} x {mat.size.dep}
                    </Text>
                  </Box>
                ))}
              </Box>
            )}
          </Box>

          {item.userName !== 'offical' ? (
            isSupporting ? (
              <Flex alignItems="center" gap={2}>
                <Text as="span">+</Text>
                <input
                  type="number"
                  className="w-20 rounded-md border p-1"
                  value={supportPrice}
                  onChange={(e: any) => handleSupportChange(Number(e.target.value))}
                  onBlur={saveSupportPrice}
                  min={0}
                />
                {/* No Determine button */}
                <Box
                  as="button"
                  onClick={closeSupport}
                  borderRadius="md" bg="gray.400" px={2} py={1} color="white"
                >
                  X
                </Box>
              </Flex>
            ) : (
              <Box
                as="button"
                onClick={handleSupportClick}
                mt={1} w="fit-content" borderRadius="4xl" bg="orange.400" px={2} py={1} textAlign="center" fontFamily="sans" fontSize="sm" color="white" _hover={{ bg: 'orange.500' }}
              >
                クリエイターを支援
              </Box>
            )
          ) : (
            <Text w={36} />
          )}

          <Flex w="fit-content" borderBottomWidth={2} borderColor="gray.400" px={2} pt={2} fontSize="2xl" fontWeight="medium" color="black">
            <JapaneseYen />
            <Flex alignItems="center">
              {basePrice}
              {currentSupport > 0 && (
                <Text as="span" ml={1} fontSize="base" color="gray.600">
                  {` + ${currentSupport}`}
                </Text>
              )}
            </Flex>
          </Flex>
        </Flex>

        <Flex flexDir="column" alignItems="center">
          <Flex alignItems="center" borderRadius="lg" px={3} py={1} fontSize="lg" color="gray.700">
            <button
              onClick={() => apF({ quantity: -1 })}
              className={`px-2 text-xl ${item.amount === 1 ? 'cursor-not-allowed text-gray-400' : 'text-red-600 hover:text-red-800'}`}
              disabled={item.amount === 1}
            >
              -
            </button>
            <Text mx={2} fontWeight="medium" color="gray.800">
              {item.amount}
            </Text>
            <Box
              as="button"
              onClick={() => apF({ quantity: 1 })}
              px={2} fontSize="xl" color="black"
            >
              +
            </Box>
          </Flex>
          <Box
            as="button"
            mt={1} fontSize="sm" color="red.400" _hover={{ color: 'red.600' }}
            onClick={() => apF({ remove: true })}
          >
            <Trash2 />
          </Box>
        </Flex>
      </Flex>
    </>
  );
}
