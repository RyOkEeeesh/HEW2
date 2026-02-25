'use client';

import { useState } from "react";
import { Reorder } from "framer-motion";

type ReorderListProps = {
  isBeside: boolean;
  items: string[];
  setItems: (a: any[]) => void;
  children: React.JSX.Element | React.JSX.Element[];
}

export default function ReorderList({ isBeside, items, setItems, children}: ReorderListProps) {
  return (
    <Reorder.Group
      axis={isBeside ? 'x': 'y'}
      values={items}
      onReorder={setItems}
    >
      

    </Reorder.Group>
  )
}