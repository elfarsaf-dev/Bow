import { z } from "zod";

export const botStatusSchema = z.object({
  state: z.enum(["connecting", "connected", "qr", "disconnected"]),
  qr: z.string().optional(),
  user: z.object({
    id: z.string(),
    name: z.string().optional(),
  }).optional(),
});

export type BotStatus = z.infer<typeof botStatusSchema>;

export const sendMessageSchema = z.object({
  number: z.string().min(1, "Number is required"),
  message: z.string().min(1, "Message is required"),
});

export type SendMessageRequest = z.infer<typeof sendMessageSchema>;
