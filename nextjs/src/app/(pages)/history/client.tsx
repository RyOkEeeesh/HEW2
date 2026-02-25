'use client';

import { OrderHistory, OrderHistoryItem } from '@/app/actions/_sqlcall/order';
import Image from 'next/image';
import Link from 'next/link';
import { Box, Flex, Text, Heading } from '@chakra-ui/react';

export default function HistoryItem({ orders }: { orders: OrderHistory[] }) {
  return (
    <Flex w="full" direction="column" alignItems="center" p={8} color="black">
      <Heading as="h1" mb={8} fontSize="3xl" fontWeight="bold">注文履歴</Heading>
      <Flex w="full" maxW="4xl" direction="column" gap={6}>
        {orders.length === 0 ? (
          <Box textAlign="center" color="gray.500">
            <Text>注文履歴がありません。</Text>
          </Box>
        ) : (
          orders.map((order) => (
            <Box
              key={order.deliveryID}
              overflow="hidden" borderRadius="xl" borderWidth={1} borderColor="gray.200" bg="white" boxShadow="sm"
            >
              <Flex alignItems="center" justify="space-between" borderBottomWidth={1} borderColor="gray.100" bg="gray.50" px={6} py={4}>
                <Flex gap={4} fontSize="sm" color="gray.600">
                  <Box>
                    <Text fontWeight="semibold">注文日</Text>
                    <Text>
                      {order.saleDate
                        ? new Date(order.saleDate).toLocaleDateString()
                        : '日付不明'}
                    </Text>
                  </Box>
                  <Box>
                    <Text fontWeight="semibold">合計金額</Text>
                    <Text>¥{order.totalAmount.toLocaleString()}</Text>
                  </Box>
                  <Box>
                    <Text fontWeight="semibold">配送状況</Text>
                    <Text>{order.deliveryStatus}</Text>
                  </Box>
                </Flex>
                <Box textAlign="right">
                  <Text fontSize="sm" fontWeight="medium" color="gray.500">
                    注文番号 # {order.deliveryID.slice(0, 8)}...
                  </Text>
                  <Box
                    asChild
                    mt={1} display="inline-block" fontSize="xs" fontWeight="medium" color="indigo.600" _hover={{ color: 'indigo.500' }}
                  >
                    <Link href={`/history/${order.deliveryID}`}>詳細を見る &rarr;</Link>
                  </Box>
                </Box>
              </Flex>

              <Box asChild display="block">
                <Link href={`/history/${order.deliveryID}`}>
                  <Box css={{ "& > *:not(:last-child)": { borderBottom: "1px solid", borderColor: "var(--chakra-colors-gray-100)" } }} transition="background-color 0.2s" _hover={{ bg: 'gray.50' }}>
                  {order.items.map((item: OrderHistoryItem, index: number) => (
                    <Flex key={index} gap={6} p={6}>
                      <Box position="relative" boxSize="24" flexShrink={0} overflow="hidden" borderRadius="md" borderWidth={1} borderColor="gray.200">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.productName}
                            fill
                            style={{ objectFit: 'cover', objectPosition: 'center' }}
                            unoptimized
                          />
                        ) : (
                          <Flex boxSize="full" alignItems="center" justify="center" bg="gray.100" color="gray.400">
                            No Img
                          </Flex>
                        )}
                      </Box>
                      <Flex flex={1} direction="column">
                        <Flex justify="space-between" fontSize="base" fontWeight="medium" color="gray.900">
                          <Heading as="h3" fontSize="base">{item.productName}</Heading>
                          <Text>¥{item.totalPrice?.toLocaleString()}</Text>
                        </Flex>
                        <Text mt={1} fontSize="sm" color="gray.500">
                          {item.materialName} / {item.width}x{item.height}x
                          {item.depth}
                        </Text>
                        <Flex flex={1} alignItems="flex-end" justify="space-between" fontSize="sm">
                          <Text color="gray.500">数量: {item.quantity}</Text>
                        </Flex>
                      </Flex>
                    </Flex>
                  ))}
                </Box>
                </Link>
              </Box>
            </Box>
          ))
        )}
      </Flex>
    </Flex>
  );
}
