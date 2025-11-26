import { useState, useRef, useEffect } from "react";

import { useSearchApi } from "../../../hooks/useSearchApi";
import { SearchInput } from "./SearchInput";
import { SearchResults } from "./SearchResults";

interface AutocompleteProps {
  placeholder?: string;
  onSelect: (item: any) => void;
  searchEndpoint: string;
  displayKey: string;
  searchKey: string;
  debounceMs?: number;
  maxResults?: number;
  selectedValue?: string;
}

export const Autocomplete = ({ placeholder = "Search...", onSelect, searchEndpoint, displayKey, searchKey, debounceMs = 300, maxResults = 10 }: AutocompleteProps) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    data: results,
    isLoading,
    error,
  } = useSearchApi({
    endpoint: searchEndpoint,
    query,
    searchKey,
    debounceMs,
    maxResults,
    enabled: query.length > 0,
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || !results?.length) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleSelect(results[selectedIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    setIsOpen(value.length > 0);
    setSelectedIndex(-1);
  };

  const handleSelect = (item: any) => {
    setQuery(item[displayKey]);
    setIsOpen(false);
    setSelectedIndex(-1);
    onSelect(item);
  };

  const handleInputFocus = () => {
    if (query.length > 0) {
      setIsOpen(true);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <SearchInput
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={handleInputFocus}
        placeholder={placeholder}
        isLoading={isLoading}
        isOpen={isOpen}
      />

      {isOpen && (
        <SearchResults results={results || []} isLoading={isLoading} error={error} selectedIndex={selectedIndex} onSelect={handleSelect} displayKey={displayKey} query={query} />
      )}
    </div>
  );
};
