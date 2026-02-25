"use client";
import ItemViewPoint from "@/app/lib/@ItemViewStyle/page";

import { ItemView } from "@/app/types/item";
import { getItemServerAction } from "@/app/actions/itemActions/getItemServerAction";
import { useEffect, useState } from "react";
import { Box, Flex } from "@chakra-ui/react";

export default function ItemsLists() {
  const [items, setItems] = useState<ItemView[]>();
  useEffect(() => {
    getItemServerAction().then((e) => {
      if (!e) return;
      setItems(e);
    });
  }, []);

  return (
    <Flex w="full" alignItems="center" justify="center">
      <Box w="80%">
        <ItemViewPoint items={items}></ItemViewPoint>
      </Box>
    </Flex>
  );
}
