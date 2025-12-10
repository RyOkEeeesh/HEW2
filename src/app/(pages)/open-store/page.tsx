"use client";

import { useState } from "react";
import { createProductAction } from "./action";
import { searchTagsAction } from "./searchTags";
import Link from "next/link";
import {
  ArrowLeft,
  Upload,
  X,
  Plus,
  Tag as TagIcon,
  Loader2,
} from "lucide-react";
import Image from "next/image";

export default function OpenStorePage() {
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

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
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setCurrentTag("");
      setSuggestions([]);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    const result = await createProductAction(formData);
    setIsSubmitting(false);
    if (result?.error) {
      alert(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link
              href="/"
              className="mb-2 flex items-center gap-1 text-sm text-gray-500 transition-colors hover:text-gray-800"
            >
              <ArrowLeft size={16} /> Back to Home
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
              Open Store Design
            </h1>
            <p className="mt-2 text-gray-600">
              Share your unique product design with the world.
            </p>
          </div>
        </div>

        <form
          action={handleSubmit}
          className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl"
        >
          <div className="grid min-h-[600px] grid-cols-1 lg:grid-cols-3">
            {/* Left Column: Image Upload */}
            <div className="flex flex-col justify-center border-b border-gray-100 bg-gray-50/50 p-8 lg:border-r lg:border-b-0 lg:p-10">
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-gray-700">
                  Product Image
                </label>
                <div className="group relative">
                  <div
                    className={`relative aspect-square w-full rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out ${previewUrl ? "border-gray-300 bg-white" : "border-blue-300 bg-blue-50 hover:border-blue-400 hover:bg-blue-100"} flex cursor-pointer flex-col items-center justify-center overflow-hidden`}
                  >
                    <input
                      type="file"
                      name="image"
                      accept="image/png, image/jpeg"
                      required
                      onChange={handleImageChange}
                      className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                    />

                    {previewUrl ? (
                      <Image
                        src={previewUrl}
                        alt="Preview"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="p-6 text-center text-blue-500 transition-colors group-hover:text-blue-600">
                        <Upload
                          className="mx-auto mb-3 h-12 w-12"
                          strokeWidth={1.5}
                        />
                        <span className="block text-sm font-medium">
                          Click or drag to upload
                        </span>
                        <span className="mt-1 block text-xs text-blue-400">
                          PNG, JPG up to 10MB
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Details */}
            <div className="flex flex-col p-8 lg:col-span-2 lg:p-10">
              <div className="flex-1 space-y-8">
                {/* Product Name */}
                <div className="group">
                  <label className="mb-2 block text-sm font-semibold text-gray-700 transition-colors group-focus-within:text-blue-600">
                    Product Name
                  </label>
                  <input
                    name="name"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 font-medium placeholder-gray-400 transition-all outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                    placeholder="e.g. Minimalist Wooden Chair"
                  />
                </div>

                {/* Description */}
                <div className="group">
                  <label className="mb-2 block text-sm font-semibold text-gray-700 transition-colors group-focus-within:text-blue-600">
                    Description
                  </label>
                  <textarea
                    name="description"
                    required
                    rows={4}
                    className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-4 placeholder-gray-400 transition-all outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                    placeholder="Tell the story behind your design..."
                  />
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                  {/* Price */}
                  <div className="group">
                    <label className="mb-2 block text-sm font-semibold text-gray-700 transition-colors group-focus-within:text-blue-600">
                      Base Price (¥)
                    </label>
                    <div className="relative">
                      <span className="absolute top-1/2 left-4 -translate-y-1/2 font-medium text-gray-400">
                        ¥
                      </span>
                      <input
                        type="number"
                        name="amount"
                        required
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 pl-8 font-medium placeholder-gray-400 transition-all outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                        placeholder="1000"
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="group relative">
                    <label className="mb-2 block text-sm font-semibold text-gray-700 transition-colors group-focus-within:text-blue-600">
                      Tags
                    </label>
                    <div className="relative">
                      <div className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400">
                        <TagIcon size={18} />
                      </div>
                      <input
                        type="text"
                        value={currentTag}
                        onChange={(e) => handleSearchTags(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 pr-14 pl-11 placeholder-gray-400 transition-all outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                        placeholder="Search or add tags..."
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddTag(currentTag);
                          }
                        }}
                        onBlur={() => setTimeout(() => setSuggestions([]), 200)}
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag(currentTag)}
                        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg bg-blue-100 p-2 text-blue-600 transition-colors hover:bg-blue-200"
                      >
                        <Plus size={18} />
                      </button>
                    </div>

                    {suggestions.length > 0 && (
                      <ul className="animate-in fade-in zoom-in-95 absolute z-50 mt-2 max-h-48 w-full overflow-y-auto rounded-xl border border-gray-100 bg-white py-2 shadow-xl duration-200">
                        {suggestions.map((suggestion) => (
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

                    <div className="mt-3 flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="animate-in fade-in zoom-in-95 inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1 text-sm font-medium text-white shadow-sm duration-200"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="transition-colors hover:text-red-300"
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                      {tags.length === 0 && (
                        <span className="py-1 text-sm text-gray-400 italic">
                          No tags selected
                        </span>
                      )}
                    </div>
                    <input
                      type="hidden"
                      name="tags"
                      value={JSON.stringify(tags)}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-10 border-t border-gray-100 pt-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gray-900 to-gray-800 py-4 text-lg font-bold text-white shadow-lg shadow-gray-200 transition-all hover:scale-[1.01] hover:shadow-xl hover:shadow-gray-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" /> Publishing...
                    </>
                  ) : (
                    "Publish Product"
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
