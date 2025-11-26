import { Fragment } from "react";
import { User, AlertCircle, Search } from "lucide-react";

interface SearchResultsProps {
  results: any[];
  isLoading: boolean;
  error: string | null;
  selectedIndex: number;
  onSelect: (item: any) => void;
  displayKey: string;
  query: string;
}

export const SearchResults = ({ results, isLoading, error, selectedIndex, onSelect, displayKey, query }: SearchResultsProps) => {
  const escapeRegExp = (string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;

    const escapedQuery = escapeRegExp(query);
    const parts = text.split(new RegExp(`(${escapedQuery})`, "gi"));
    return parts.map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={index} className="bg-yellow-200 text-yellow-900 px-1 rounded">
          {part}
        </mark>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    );
  };

  return (
    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-hidden animate-in slide-in-from-top-2 duration-200">
      {isLoading && (
        <div className="p-4 text-center text-gray-500">
          <div className="inline-flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            Searching...
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 text-center text-red-500">
          <div className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        </div>
      )}

      {!isLoading && !error && results.length === 0 && query && (
        <div className="p-4 text-center text-gray-500">
          <div className="inline-flex items-center gap-2">
            <Search className="w-4 h-4" />
            No results found for "{query}"
          </div>
        </div>
      )}

      {!isLoading && !error && results.length > 0 && (
        <div className="max-h-80 overflow-y-auto">
          <div className="px-3 py-2 text-xs font-medium text-gray-500 bg-gray-50 border-b border-gray-100">
            {results.length} result{results.length !== 1 ? "s" : ""} found
          </div>
          {results.map((item, index) => (
            <div
              key={item.id || index}
              onClick={() => onSelect(item)}
              className={`px-4 py-3 cursor-pointer border-b border-gray-50 last:border-b-0 transition-colors duration-150 flex items-center gap-3 ${
                index === selectedIndex ? "bg-blue-50 border-l-4 border-l-blue-500" : "hover:bg-gray-50"
              }`}
            >
              <div className="flex-shrink-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${index === selectedIndex ? "bg-blue-100" : "bg-gray-100"}`}>
                  <User className={`w-4 h-4 ${index === selectedIndex ? "text-blue-600" : "text-gray-500"}`} />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 truncate">{highlightMatch(item[displayKey], query)}</div>
                {item.email && <div className="text-sm text-gray-500 truncate mt-1">{item.email}</div>}
                {item.username && <div className="text-xs text-gray-400 truncate">@{item.username}</div>}
              </div>
              {index === selectedIndex && (
                <div className="flex-shrink-0">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
