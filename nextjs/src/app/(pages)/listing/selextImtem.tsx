"use client";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { getMyItems } from "./action";
import Image from "next/image";
import { Box, Flex, Button } from "@chakra-ui/react";

export default function SelectItem({
  isSelect,
  setIsSelect,
}: {
  isSelect: {
    isActiveWindow: boolean;
    selectItem: string | undefined;
  };
  setIsSelect: Dispatch<
    SetStateAction<{
      isActiveWindow: boolean;
      selectItem: string | undefined;
    }>
  >;
}) {
  const [def, setDef] = useState<string>();
  const [items, setItems] = useState<
    { image: string; id: string }[] | undefined
  >();
  useEffect(() => {
    setDef(isSelect.selectItem);
    getMyItems().then((e) => {
      setItems(e);
    });
  }, []);
  return (
    <Flex
      position="absolute" inset={0} zIndex={10} w="full" flexDir="column" alignItems="center" justify="center" bg="blackAlpha.400" css={{ backdropFilter: "blur(16px)" }} className="nv"
      onClick={() => setIsSelect({ selectItem: def, isActiveWindow: false })}
    >
      <Box
        h="70vh" w="90vw" borderRadius="2xl" bg="white" p={5} css={{ filter: "drop-shadow(0 25px 25px rgba(0,0,0,0.15))", backdropFilter: "blur(64px)" }}
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
        }}
      >
        <Flex boxSize="95%" wrap="wrap" gap={5}>
          {items?.map((item, key) => (
            <Box
              onClick={() =>
                setIsSelect((e) => ({ ...e, selectItem: item.id }))
              }
              key={key}
              position="relative" zIndex={20} h={52} w={52} borderRadius="3xl" css={{ filter: "drop-shadow(0 25px 25px rgba(0,0,0,0.15))" }} border={isSelect.selectItem == item.id ? "4px solid" : "none"} borderColor="amber.400"
            >
              <Image
                src={item.image}
                alt={item.id}
                fill
                style={{ zIndex: -10, borderRadius: "1rem", objectFit: "cover" }}
                unoptimized
              />
            </Box>
          ))}
        </Flex>
        <Box h={10} w="full">
          <Box h={2} w="full" borderRadius="full" bg="#D9D9D9"></Box>
          <Flex h={10} alignItems="center" justify="center" gap={5}>
            <Button
              h={10}
              onClick={() =>
                setIsSelect({ isActiveWindow: false, selectItem: def })
              }
            >
              戻る
            </Button>
            <Button
              onClick={() =>
                setIsSelect((e) => ({ ...e, isActiveWindow: false }))
              }
            >
              決定
            </Button>
          </Flex>
        </Box>
      </Box>
    </Flex>
  );
}
