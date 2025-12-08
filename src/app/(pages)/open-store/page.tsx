"use client";

import { useState, useRef } from "react";
import { createProductAction } from "./action";
import { searchTagsAction } from "./searchTags";
import Link from "next/link";
import { ArrowLeft, Upload, X, Plus, Tag as TagIcon, Loader2 } from "lucide-react";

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
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/" className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1 mb-2 transition-colors">
              <ArrowLeft size={16} /> Back to Home
            </Link>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Open Store Design</h1>
            <p className="mt-2 text-gray-600">Share your unique product design with the world.</p>
          </div>
        </div>

        <form action={handleSubmit} className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-3 min-h-[600px]">
            {/* Left Column: Image Upload */}
            <div className="p-8 lg:p-10 bg-gray-50/50 border-b lg:border-b-0 lg:border-r border-gray-100 flex flex-col justify-center">
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-gray-700">Product Image</label>
                <div className="relative group">
                  <div className={`
                    relative w-full aspect-square rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out
                    ${previewUrl ? 'border-gray-300 bg-white' : 'border-blue-300 bg-blue-50 hover:bg-blue-100 hover:border-blue-400'}
                    flex flex-col items-center justify-center cursor-pointer overflow-hidden
                  `}>
                    <input
                      type="file"
                      name="image"
                      accept="image/png, image/jpeg"
                      required
                      onChange={handleImageChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />

                    {previewUrl ? (
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center p-6 text-blue-500 group-hover:text-blue-600 transition-colors">
                        <Upload className="w-12 h-12 mx-auto mb-3" strokeWidth={1.5} />
                        <span className="block text-sm font-medium">Click or drag to upload</span>
                        <span className="block text-xs mt-1 text-blue-400">PNG, JPG up to 10MB</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Details */}
            <div className="lg:col-span-2 p-8 lg:p-10 flex flex-col">
              <div className="space-y-8 flex-1">
                {/* Product Name */}
                <div className="group">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors">
                    Product Name
                  </label>
                  <input
                    name="name"
                    required
                    className="w-full p-4 bg-gray-50 border-gray-200 border rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium placeholder-gray-400"
                    placeholder="e.g. Minimalist Wooden Chair"
                  />
                </div>

                {/* Description */}
                <div className="group">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors">
                    Description
                  </label>
                  <textarea
                    name="description"
                    required
                    rows={4}
                    className="w-full p-4 bg-gray-50 border-gray-200 border rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none resize-none placeholder-gray-400"
                    placeholder="Tell the story behind your design..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Price */}
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors">
                      Base Price (¥)
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">¥</span>
                      <input
                        type="number"
                        name="amount"
                        required
                        className="w-full pl-8 p-4 bg-gray-50 border-gray-200 border rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium placeholder-gray-400"
                        placeholder="1000"
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="group relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors">
                      Tags
                    </label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        <TagIcon size={18} />
                      </div>
                      <input
                        type="text"
                        value={currentTag}
                        onChange={(e) => handleSearchTags(e.target.value)}
                        className="w-full pl-11 pr-14 p-4 bg-gray-50 border-gray-200 border rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none placeholder-gray-400"
                        placeholder="Search or add tags..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddTag(currentTag);
                          }
                        }}
                        onBlur={() => setTimeout(() => setSuggestions([]), 200)}
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag(currentTag)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                      >
                        <Plus size={18} />
                      </button>
                    </div>

                    {suggestions.length > 0 && (
                      <ul className="absolute z-50 w-full bg-white border border-gray-100 rounded-xl shadow-xl mt-2 py-2 max-h-48 overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
                        {suggestions.map((suggestion) => (
                          <li
                            key={suggestion}
                            onClick={() => handleAddTag(suggestion)}
                            className="px-4 py-2 cursor-pointer hover:bg-blue-50 text-gray-700 transition-colors flex items-center gap-2"
                          >
                            <TagIcon size={14} className="text-gray-400" />
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex flex-wrap gap-2 mt-3">
                      {tags.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-900 text-white rounded-full text-sm font-medium shadow-sm animate-in fade-in zoom-in-95 duration-200">
                          {tag}
                          <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-300 transition-colors">
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                      {tags.length === 0 && (
                        <span className="text-sm text-gray-400 italic py-1">No tags selected</span>
                      )}
                    </div>
                    <input type="hidden" name="tags" value={JSON.stringify(tags)} />
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-gray-900 to-gray-800 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-gray-200 hover:shadow-xl hover:shadow-gray-300 hover:scale-[1.01] transition-all active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
