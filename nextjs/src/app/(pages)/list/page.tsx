"use client";

import { useEffect, useState } from "react";
import { getMyItems } from "./action";

export default function Home() {
  const [item, setItem] = useState<
    | {
        image: string;
        id: string;
      }[]
    | undefined
  >();
  useEffect(() => {
    const i = async () => {
      const t = await getMyItems();
      setItem(t);
    };
    i();
  }, []);
  return <div></div>;
}
