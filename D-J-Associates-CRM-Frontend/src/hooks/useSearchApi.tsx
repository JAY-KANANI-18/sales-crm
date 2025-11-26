import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "../utils/apiClient";

interface UseSearchApiProps {
  endpoint: string;
  query: string;
  searchKey: string;
  debounceMs: number;
  maxResults: number;
  enabled: boolean;
}

const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export const useSearchApi = ({ endpoint, query, searchKey, debounceMs, maxResults, enabled }: UseSearchApiProps) => {
  const debouncedQuery = useDebounce(query, debounceMs);

  const searchFunction = useCallback(async () => {
    if (!debouncedQuery || debouncedQuery.length === 0) {
      return [];
    }

    console.log(`Searching for: ${debouncedQuery}`);

    try {
      const token = localStorage.getItem("token");
      const url = `${endpoint}?search=${query}`;
      const response = await apiClient.get(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const data = await response.data;
      return data;
    } catch (error) {
      console.error("Search API error:", error);
      throw new Error("Failed to search. Please try again.");
    }
  }, [endpoint, debouncedQuery, searchKey, maxResults]);

  const queryResult = useQuery({
    queryKey: ["search", endpoint, debouncedQuery],
    queryFn: searchFunction,
    enabled: enabled && debouncedQuery.length > 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
  });

  return {
    data: queryResult.data,
    isLoading: queryResult.isLoading,
    error: queryResult.error?.message || null,
  };
};
