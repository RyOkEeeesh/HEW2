"use client";

import MainNavigation from "@/app/lib/@MainNavgation/page";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { getImageByPublicId, openStore, searchTagsAction } from "./action";
import SelectItem from "./selextImtem";
import { descriptionZod, priceZod, tagType, tagZod, titleZod } from "./types";
import { AlertCircle, Plus, TagIcon, X } from "lucide-react";
import Image from "next/image";
import z from "zod";
import { Box, Flex, Text, Input, Textarea, Button } from "@chakra-ui/react";

export default function OpenStorePage({ publicID }: { publicID?: string }) {
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [category, setCategory] = useState<tagType[]>([]);
  const [value, setValue] = useState<number>(0);
  const [errMessage, setErrMessage] = useState<string>("");
  const [isActiveSentButton, setIsActiveSentButton] = useState<boolean>(true);
  const [image, setImage] = useState<string | undefined>();
  const [isSelect, setIsSelect] = useState<{
    isActiveWindow: boolean;
    selectItem: string | undefined;
  }>({ isActiveWindow: false, selectItem: publicID });

  const submit = async () => {
    setIsActiveSentButton(false);

    try {
      if (!isSelect.selectItem) throw new Error("デザインを選択してください");
      titleZod.parse(name);
      descriptionZod.parse(description);
      priceZod.parse(value);
      for (const t of category) tagZod.parse(t);
      const response = await openStore({
        name,
        description,
        tagsString: category,
        price: value,
        publicID: isSelect.selectItem!,
      });

      if (response && response.errMessage) {
        setErrMessage(response.errMessage);
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrMessage(`${error.issues[0].message} `);
      } else if (error instanceof Error) {
        setErrMessage(error.message);
      }
      // console.error(error);
    } finally {
      setIsActiveSentButton(true);
    }
  };
  useEffect(() => {
    if (isSelect.selectItem) {
      const t = async () => {
        setImage(
          (await getImageByPublicId({ id: isSelect.selectItem! })) ?? undefined,
        );
      };
      t();
    }
  }, [isSelect.selectItem]);

  return (
    <MainNavigation>
      <Box position="relative" w="full" className="nv">
        {isSelect.isActiveWindow ? (
          <SelectItem
            isSelect={isSelect}
            setIsSelect={setIsSelect}
          ></SelectItem>
        ) : null}
        <Flex position="relative" zIndex={-10} w="full" alignItems="center" justify="center" gap={10} className="nv">
          <Flex
            as="button"
            boxSize={96} cursor="pointer" flexDir="column" alignItems="center" justify="center" gap={5} borderRadius="4xl" borderWidth={4} borderColor="#B1B1B1" bg="#F5F6F2" p={5}
            onClick={() => setIsSelect((e) => ({ ...e, isActiveWindow: true }))}
          >
            {isSelect.selectItem && image ? (
              <Box position="relative" boxSize="full">
                <Image
                  src={image}
                  alt="selected design"
                  unoptimized
                  fill
                  style={{ borderRadius: '2rem', objectFit: 'cover' }}
                />
              </Box>
            ) : (
              <>
                <Box as={Plus} boxSize={20} color="#B1B1B1" strokeWidth={1} />
                <Text fontSize="xl" textWrap="balance" color="gray.500">
                  出品するデザインを選択してください
                </Text>
              </>
            )}
          </Flex>
          <Flex flexDir="column" gap={5} borderRadius="3xl" p={5} css={{ filter: 'drop-shadow(0 25px 25px rgba(0,0,0,0.15))', backgroundColor: 'rgba(217, 217, 217, 0.24)' }}>
            <Box>
              <Input
                type="text"
                value={name}
                onChange={(e: any) => setName(e.target.value)}
                placeholder="商品名"
                position="relative" h="full" w="full" borderBottomWidth={2} borderColor="transparent" bg="transparent" outline="none" transition="all 0.2s" _hover={{ borderColor: "#FFAE46" }} _focus={{ borderColor: "#FFAE46" }} _active={{ borderColor: "#FFAE46" }} css={{ caretColor: "#FFAE46" }}
              />
            </Box>
            <Box>
              <Textarea
                value={description}
                onChange={(e: any) => setDescription(e.target.value)}
                placeholder="商品詳細"
                position="relative" zIndex={20} h="full" w="full" resize="none" borderBottomWidth={2} borderColor="transparent" bg="transparent" outline="none" transition="all 0.2s" _hover={{ borderColor: "#FFAE46" }} _focus={{ borderColor: "#FFAE46" }} _active={{ borderColor: "#FFAE46" }} css={{ caretColor: "#FFAE46" }}
              />
            </Box>
            <Box>
              <Tag tags={category} setTags={setCategory}></Tag>
            </Box>
            <Flex gap={5} alignItems="center">
              <Text as="label">価格</Text>
              <Input
                type="number"
                value={value}
                onChange={(e: any) => setValue(Number(e.target.value))}
                borderBottomWidth={2} borderColor="#FFAE46" outline="none"
              />
            </Flex>
            <Text textAlign="center" color="red.400">{errMessage}</Text>
            <Button
              onClick={submit} disabled={!isActiveSentButton}
              borderRadius="full" bg="#FFAE46" py={2} fontWeight="bold" color="white" transition="background-color 0.2s" _hover={{ bg: "#e59c3a" }} _disabled={{ bg: "gray.300", cursor: "not-allowed" }}
            >
              出品
            </Button>
          </Flex>
        </Flex>
      </Box>
    </MainNavigation>
  );
}

function Tag({
  tags,
  setTags,
}: {
  tags: tagType[] | undefined;
  setTags: Dispatch<SetStateAction<tagType[]>>;
}) {
  const [currentTag, setCurrentTag] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleSearchTags = async (query: string) => {
    setCurrentTag(query);
    if (query.length > 0) {
      const results = await searchTagsAction(query);
      setSuggestions(results);
    } else {
      setSuggestions([]);
    }
  };

  const handleAddTag = (tagToAdd: string) => {
    const trimmed = tagToAdd.trim();

    if (trimmed && !tags?.includes(trimmed)) {
      setTags([...(tags || []), trimmed]);
      setCurrentTag("");
      setSuggestions([]);
    }
  };
  return (
    <Box position="relative" role="group">
      <Flex h={10} w="full" alignItems="center" justify="flex-start" gap={2} textAlign="center">
        <Box as={TagIcon} boxSize="18px" minH={7} minW={7} strokeWidth={1.5} />
        <Input
          type="text"
          value={currentTag}
          onChange={(e) => handleSearchTags(e.target.value)}
          position="relative" w="full" borderBottomWidth={2} borderColor="transparent" bg="transparent" outline="none" transition="all 0.2s" _hover={{ borderColor: "#FFAE46" }} _focus={{ borderColor: "#FFAE46" }} _active={{ borderColor: "#FFAE46" }} css={{ caretColor: "#FFAE46" }}
          placeholder="タグ"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddTag(currentTag);
            }
          }}
          onBlur={() => setTimeout(() => setSuggestions([]), 200)}
        />
        <Flex
          as="button"
          minH={10} minW={10} flexDir="column" alignItems="center" justify="center" borderRadius="full" bg="blue.100"
          onClick={() => handleAddTag(currentTag)}
        >
          <Box as={Plus} boxSize="18px" color="blue.400" />
        </Flex>
      </Flex>

      {/* サジェスト */}
      {suggestions.length > 0 && (
        <Box as="ul" position="absolute" zIndex={50} mt={2} maxH={48} w="full" overflowY="auto" borderRadius="xl" borderWidth={1} borderColor="gray.100" bg="white" py={2} boxShadow="xl">
          {suggestions.map((suggestion) => (
            <Flex
              as="li"
              key={suggestion}
              onClick={() => handleAddTag(suggestion)}
              cursor="pointer" alignItems="center" gap={2} px={4} py={2} color="gray.700" transition="colors 0.2s" _hover={{ bg: "blue.50" }}
            >
              <Box as={TagIcon} boxSize="14px" color="gray.400" />
              {suggestion}
            </Flex>
          ))}
        </Box>
      )}

      <Flex mt={3} w="full" maxW={96} wrap="wrap" gap={2}>
        {tags?.map((tag) => (
          <Flex
            key={tag}
            display="inline-flex" alignItems="center" gap={1.5} borderRadius="full" bg="#D9D9D9" px={3} py={1} fontSize="sm" fontWeight="medium"
          >
            {tag}
            <Box
              as="button"
              onClick={() => setTags(tags?.filter((t) => t !== tag))}
              cursor="pointer" transition="colors 0.2s" _hover={{ color: "red.400" }}
            >
              <X size={16} />
            </Box>
          </Flex>
        ))}
        {tags?.length === 0 && (
          <Text as="span" py={1} fontSize="sm" fontStyle="italic" color="gray.400">
            No tags selected
          </Text>
        )}
      </Flex>
    </Box>
  );
}
