import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useEffect } from "react";
import { toast } from "react-toastify";

import apiClient from "../utils/apiClient";

export const useFetchData = <T>(url: string, options?: Record<string, unknown>) => {
  const token = localStorage.getItem("token");
  const { data, isLoading, error } = useQuery<T>({
    queryKey: [url.split("?")[0], url.split("?")[1]],
    queryFn: async () => {
      try {
        const response = await apiClient.get(url, {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        });
        return response.data;
      } catch (err: any) {
        if (err?.response?.status === 404) {
          // If the expected data is an array, return []
          // If it's an object, return {}
          // Here, we assume array for history, otherwise you can adjust as needed
          return [] as T;
        }
        throw err;
      }
    },
    ...options,
  });

  useEffect(() => {
    if (error) {
      const axiosError = error as AxiosError & {
        response?: {
          data?: { message: string };
        };
      };

      if (axiosError.code === "ERR_NETWORK") toast.error("Please check your internet connection");
      else toast.error(axiosError?.response?.data?.message || "Please Login again");

      if (axiosError?.response?.status === 401 || axiosError?.response?.status === 403) {
        localStorage.removeItem("token");
        window.location.href = "/signin";
      }
    }
  }, [error]);

  return { data, isLoading, error };
};