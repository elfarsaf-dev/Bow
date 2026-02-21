import type { Express } from "express";
import type { Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";
import { waBot } from "./whatsapp";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Start the bot in the background
  waBot.start().catch(console.error);

  app.get("/api/users", async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      res.json(allUsers);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { isPremium } = req.body;
      const user = await storage.updateUser(id, { isPremium });
      res.json(user);
    } catch (err) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.get(api.bot.status.path, async (req, res) => {
    res.json(waBot.status);
  });

  app.post(api.bot.sendMessage.path, async (req, res) => {
    try {
      const input = api.bot.sendMessage.input.parse(req.body);
      await waBot.sendMessage(input.number, input.message);
      res.json({ success: true });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      return res.status(500).json({ message: err instanceof Error ? err.message : "Internal error" });
    }
  });

  app.post(api.bot.logout.path, async (req, res) => {
    try {
      await waBot.logout();
      // Restart the bot to get a new QR
      waBot.start().catch(console.error);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ message: err instanceof Error ? err.message : "Internal error" });
    }
  });

  return httpServer;
}
