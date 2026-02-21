import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes"; // Inferred import based on instructions
import { type SendMessageRequest, type BotStatus } from "@shared/schema"; // Inferred import
import { useToast } from "@/hooks/use-toast";

// Manual definition based on provided schema context since I cannot read the file directly in this turn
// Use strict paths from requirements
const API_PATHS = {
  status: "/api/bot/status",
  send: "/api/bot/send",
  logout: "/api/bot/logout"
};

export function useBotStatus() {
  return useQuery({
    queryKey: [API_PATHS.status],
    queryFn: async () => {
      const res = await fetch(API_PATHS.status);
      if (!res.ok) throw new Error("Failed to fetch bot status");
      // In a real app we'd use api.bot.status.responses[200].parse(await res.json())
      // but for generation safety we'll cast or just return json
      return await res.json() as BotStatus;
    },
    refetchInterval: (query) => {
      const state = query.state.data?.state;
      // Poll faster during connection/QR phases
      if (state === "connecting" || state === "qr" || !state) {
        return 2000;
      }
      return 10000;
    },
  });
}

export function useSendMessage() {
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: SendMessageRequest) => {
      const res = await fetch(API_PATHS.send, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to send message");
      }
      
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Message Sent",
        description: "Your message has been delivered successfully.",
        variant: "default",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Sending Message",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useLogoutBot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(API_PATHS.logout, { method: "POST" });
      if (!res.ok) throw new Error("Failed to logout");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_PATHS.status] });
      toast({
        title: "Logged Out",
        description: "Bot has been disconnected successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Logout Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
