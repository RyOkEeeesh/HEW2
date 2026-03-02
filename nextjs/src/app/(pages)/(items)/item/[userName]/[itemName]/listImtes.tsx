'use client';
import { ItemViewPoint } from '@/app/components';

import { ItemView } from '@/types/item';
import { getItemServerAction } from '@/actions/itemActions/getItemServerAction';
import { useEffect, useState } from 'react';
export default function ItemsLists() {
  const [items, setItems] = useState<ItemView[]>();
  useEffect(() => {
    getItemServerAction().then(e => {
      if (!e) return;
      setItems(e);
    });
  }, []);

  return (
    <div className="flex w-full items-center justify-center">
      <div className="w-[80%]">
        <ItemViewPoint items={items}></ItemViewPoint>
      </div>
    </div>
  );
}
