import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  whatsappId: text("whatsapp_id").unique().notNull(),
  isPremium: boolean("is_premium").default(false).notNull(),
  downloadCount: integer("download_count").default(0).notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const selectUserSchema = createSelectSchema(users);

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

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
