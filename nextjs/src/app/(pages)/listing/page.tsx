'use client';

import MainNavigation from '@/app/lib/@MainNavgation/page';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { getImageByPublicId, openStore, searchTagsAction } from './action';
import SelectItem from './selextImtem';
import { descriptionZod, priceZod, tagType, tagZod, titleZod } from './types';
import { Plus, TagIcon, X } from 'lucide-react';
import Image from 'next/image';
import z from 'zod';
import { getAuth } from '@/app/actions/user/utilities/authentication';

export default function OpenStorePage({ publicID }: { publicID?: string }) {
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<tagType[]>([]);
  const [value, setValue] = useState<number>(0);
  const [errMessage, setErrMessage] = useState<string>('');
  const [isActiveSentButton, setIsActiveSentButton] = useState<boolean>(true);
  const [image, setImage] = useState<string | undefined>();
  const [isSelect, setIsSelect] = useState<{
    isActiveWindow: boolean;
    selectItem: string | undefined;
  }>({ isActiveWindow: false, selectItem: publicID });

  const submit = async () => {
    setIsActiveSentButton(false);

    try {
      if (!isSelect.selectItem) throw new Error('デザインを選択してください');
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
        setImage((await getImageByPublicId({ id: isSelect.selectItem! })) ?? undefined);
      };
      t();
    }
  }, [isSelect.selectItem]);
  useEffect(() => {
    getAuth(true);
  }, []);

  return (
    <MainNavigation>
      <div className="nv relative w-full">
        {isSelect.isActiveWindow ? (
          <SelectItem isSelect={isSelect} setIsSelect={setIsSelect}></SelectItem>
        ) : null}
        <div className="nv -z-10 flex w-full items-center justify-center gap-10">
          <button
            className="flex size-96 cursor-pointer flex-col items-center justify-center gap-5 rounded-4xl border-4 border-[#B1B1B1] bg-[#F5F6F2] p-5"
            onClick={() => setIsSelect(e => ({ ...e, isActiveWindow: true }))}
          >
            {isSelect.selectItem && image ? (
              <div className="relative size-full">
                <Image
                  src={image}
                  alt="selected design"
                  unoptimized
                  fill
                  className="rounded-4xl object-cover"
                />
              </div>
            ) : (
              <>
                <Plus className="size-20 text-[#B1B1B1]" strokeWidth={1} />
                <p className="text-xl text-balance text-gray-500">
                  出品するデザインを選択してください
                </p>
              </>
            )}
          </button>
          <div className="flex flex-col gap-5 rounded-3xl bg-[#D9D9D9]/24 p-5 drop-shadow-2xl">
            <div>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="商品名"
                className="relative h-full w-full border-[#FFAE46] bg-transparent caret-[#FFAE46] outline-none hover:border-b-2 focus:border-b-2 active:border-b-2"
              />
            </div>
            <div>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="商品詳細"
                className="relative z-20 h-full w-full resize-none border-[#FFAE46] bg-transparent caret-[#FFAE46] outline-none hover:border-b-2 focus:border-b-2 active:border-b-2"
              />
            </div>
            <div>
              <Tag tags={category} setTags={setCategory}></Tag>
            </div>
            <div className="flex gap-5">
              <label>価格</label>
              <input
                type="number"
                value={value}
                onChange={e => setValue(Number(e.target.value))}
                className="border-b-2 border-[#FFAE46] outline-none"
              />
            </div>
            <p className="text-center text-red-400">{errMessage}</p>
            <button onClick={submit} disabled={!isActiveSentButton}>
              出品
            </button>
          </div>
        </div>
      </div>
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
  const [currentTag, setCurrentTag] = useState('');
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
      setCurrentTag('');
      setSuggestions([]);
    }
  };
  return (
    <div className="group relative">
      <div className="flex h-10 w-full items-center justify-start gap-2 text-center">
        <TagIcon size={18} className="min-h-7 min-w-7" strokeWidth={1.5} />
        <input
          type="text"
          value={currentTag}
          onChange={e => handleSearchTags(e.target.value)}
          className="relative w-full border-[#FFAE46] bg-transparent caret-[#FFAE46] outline-none hover:border-b-2 focus:border-b-2 active:border-b-2"
          placeholder="タグ"
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddTag(currentTag);
            }
          }}
          onBlur={() => setTimeout(() => setSuggestions([]), 200)}
        />
        <button
          type="button"
          className="flex min-h-10 min-w-10 flex-col items-center justify-center rounded-full bg-blue-100"
          onClick={() => handleAddTag(currentTag)}
        >
          <Plus size={18} className="text-blue-400" />
        </button>
      </div>

      {/* サジェスト */}
      {suggestions.length > 0 && (
        <ul className="animate-in fade-in zoom-in-95 absolute z-50 mt-2 max-h-48 w-full overflow-y-auto rounded-xl border border-gray-100 bg-white py-2 shadow-xl duration-200">
          {suggestions.map(suggestion => (
            <li
              key={suggestion}
              onClick={() => handleAddTag(suggestion)}
              className="flex cursor-pointer items-center gap-2 px-4 py-2 text-gray-700 transition-colors hover:bg-blue-50"
            >
              <TagIcon size={14} className="text-gray-400" />
              {suggestion}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex w-full max-w-96 flex-wrap gap-2">
        {tags?.map(tag => (
          <div
            key={tag}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D9D9D9] px-3 py-1 text-sm font-medium"
          >
            {tag}
            <button
              type="button"
              onClick={() => setTags(tags?.filter(t => t !== tag))}
              className="cursor-pointer transition-colors hover:text-red-400"
            >
              <X size={16} />
            </button>
          </div>
        ))}
        {tags?.length === 0 && (
          <span className="py-1 text-sm text-gray-400 italic">No tags selected</span>
        )}
      </div>
    </div>
  );
}
