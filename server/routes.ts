import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth first
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Users API ===
  
  // List Users (Admin only ideally, but for now authenticated)
  app.get(api.users.list.path, isAuthenticated, async (req, res) => {
    // In a real app, check req.user.isAdmin here
    const users = await storage.getAllUsers();
    res.json(users);
  });

  // Get User
  app.get(api.users.get.path, isAuthenticated, async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

  // Update User (Score/Travels - Admin only ideally)
  app.patch(api.users.update.path, isAuthenticated, async (req, res) => {
    const schema = api.users.update.input;
    const input = schema.parse(req.body);
    try {
      const updated = await storage.updateUser(req.params.id, input);
      res.json(updated);
    } catch (e) {
      res.status(404).json({ message: "User not found" });
    }
  });

  // === Messages API ===
  
  // List Messages (Admin)
  app.get(api.messages.list.path, isAuthenticated, async (req, res) => {
    const msgs = await storage.getMessages();
    res.json(msgs);
  });

  // Create Message (Support)
  app.post(api.messages.create.path, isAuthenticated, async (req, res) => {
    const input = api.messages.create.input.parse(req.body);
    const user = (req as any).user; // Replit auth user object
    // Replit auth user id is in user.claims.sub or just user.id depending on implementation
    // The integration's `replitAuth.ts` sets `user.claims.sub` as the ID.
    // However, our storage uses that same ID.
    const userId = user.claims.sub;

    const msg = await storage.createMessage({
      ...input,
      userId,
    });
    res.status(201).json(msg);
  });

  return httpServer;
}
