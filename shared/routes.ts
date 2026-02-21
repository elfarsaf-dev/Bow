import { z } from "zod";
import { botStatusSchema, sendMessageSchema } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  bot: {
    status: {
      method: "GET" as const,
      path: "/api/bot/status" as const,
      responses: {
        200: botStatusSchema,
      },
    },
    sendMessage: {
      method: "POST" as const,
      path: "/api/bot/send" as const,
      input: sendMessageSchema,
      responses: {
        200: z.object({ success: z.boolean() }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      }
    },
    logout: {
      method: "POST" as const,
      path: "/api/bot/logout" as const,
      responses: {
        200: z.object({ success: z.boolean() }),
        500: errorSchemas.internal,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
