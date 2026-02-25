"use client"
import type { Slider as SliderType } from "../../types/slider";
import { ArrowLeft, ArrowRight, Dot } from "lucide-react";
import { useEffect, useState, memo } from "react";
import Image from "next/image";
import { Box, Flex } from "@chakra-ui/react";

export function Slider({ className = "", viewItems, time = 2 }: { className?: string, viewItems: SliderType[], time?: number }) {
  const [view, setView] = useState<number>(0);
  useEffect(() => {
    const intervalId = setInterval(() => {
      setView((prevView) => (viewItems.length <= prevView + 1) ? 0 : prevView + 1);
    }, time * 1000);

    return () => clearInterval(intervalId);
  }, [time, viewItems.length]);
  
  return (
    <Box className={className}>
      <Flex boxSize="full" alignItems="center" justifyContent="space-between" position="relative" p={5}>
        <Box position="absolute" bg="blue.300" boxSize="full" top={0} left={0} zIndex={10}>
          <Image src={viewItems[view].url} alt="" sizes="100vw" fill style={{ objectFit: 'cover' }} unoptimized />
        </Box>
        <Flex borderRadius="full" bg="white" boxSize={10} alignItems="center" justifyContent="center" zIndex={10}>
          <ArrowLeft />
        </Flex>
        <Flex mt="auto" gap={10} zIndex={10} css={{ "& > div": { width: "40px", height: "40px" } }}>
          {
            viewItems.map((i, k) => <Box key={k}><Dot /></Box>)
          }
        </Flex>
        <Flex borderRadius="full" bg="white" boxSize={10} alignItems="center" justifyContent="center" zIndex={10}>
          <ArrowRight />
        </Flex>
      </Flex>
    </Box>
  );
}

export default memo(Slider);