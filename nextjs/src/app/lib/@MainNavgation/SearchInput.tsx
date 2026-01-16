"use client";

import { Search } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { getSuggestions } from "@/app/actions/itemActions/getSuggestions";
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
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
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
    terms.pop();
    terms.push(suggestion);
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
    <div ref={containerRef} className="relative h-[50%] w-[50%]">
      <div className="relative z-10 flex h-full w-full items-center justify-between gap-5 rounded-2xl bg-white px-2">
        <Search />
        <div className="relative flex h-full w-full items-center">
          {/* Highlight Overlay */}
          <div
            className="pointer-events-none absolute inset-0 flex h-full w-full items-center overflow-hidden bg-transparent pl-[2px] whitespace-pre"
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
            className="relative z-20 h-full w-full bg-transparent text-transparent caret-black outline-none"
          />
        </div>
        <div></div>
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute top-full left-0 z-40 mt-1 w-full overflow-hidden rounded-2xl bg-white shadow-lg">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              className="cursor-pointer px-4 py-2 hover:bg-gray-100"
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
