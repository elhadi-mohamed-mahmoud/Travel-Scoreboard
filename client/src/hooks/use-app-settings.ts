import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { AppSettings } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

async function fetchAppSettings(): Promise<AppSettings | null> {
  const response = await fetch("/api/settings", {
    credentials: "include",
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export function useAppSettings() {
  const { data: settings, isLoading, refetch } = useQuery<AppSettings | null>({
    queryKey: ["/api/settings"],
    queryFn: fetchAppSettings,
    staleTime: 1000 * 60 * 5,
  });

  return {
    settings,
    isLoading,
    refetch,
  };
}

export function useUpdateAppSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      logoUrl?: string | null;
      supportEmail?: string | null;
      supportWhatsApp?: string | null;
    }) => {
      const res = await apiRequest("PATCH", "/api/settings", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
  });
}
