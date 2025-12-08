"use client";

import { Search } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { getSuggestions } from "@/app/api/itemActions/getSuggestions";
import { useRouter, useSearchParams } from "next/navigation";

export default function SearchInput({
  onSearch,
}: {
  onSearch?: (query: string) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setQuery(q);
    } else {
      const savedQuery = sessionStorage.getItem("searchQuery");
      if (savedQuery) {
        setQuery(savedQuery);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.trim()) {
        const results = await getSuggestions(query);
        setSuggestions(results);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    const timeoutId = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchAction = (searchQuery: string) => {
    sessionStorage.setItem("searchQuery", searchQuery);
    if (onSearch) {
      onSearch(searchQuery);
    } else {
      router.push(`/?q=${encodeURIComponent(searchQuery)}`);
    }
    setShowSuggestions(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearchAction(query);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    const terms = query.split(/\s+/);
    terms.pop(); // Remove the incomplete term
    terms.push(suggestion); // Add the suggestion
    const newQuery = terms.join(" ") + " ";
    setQuery(newQuery);
    handleSearchAction(newQuery);
  };

  const renderHighlightedText = () => {
    return query.split(/(\s+)/).map((part, index) => {
      if (part.startsWith("#")) {
        return (
          <span key={index} className="text-blue-500">
            {part}
          </span>
        );
      }
      if (part.startsWith("@")) {
        return (
          <span key={index} className="text-green-500">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div ref={containerRef} className="relative w-[50%] h-[50%]">
      <div className="bg-white w-full h-full rounded-2xl items-center justify-between flex gap-5 px-2 relative z-10">
        <Search />
        <div className="relative w-full h-full flex items-center">
          {/* Highlight Overlay */}
          <div
            className="absolute inset-0 w-full h-full bg-transparent pointer-events-none whitespace-pre flex items-center overflow-hidden pl-[2px]"
            aria-hidden="true"
          >
            {renderHighlightedText()}
          </div>
          {/* Actual Input */}
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="検索"
            className="w-full h-full outline-none bg-transparent text-transparent caret-black relative z-20"
          />
        </div>
        <div></div>
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute top-full left-0 w-full bg-white rounded-b-2xl shadow-lg mt-1 overflow-hidden z-0">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
