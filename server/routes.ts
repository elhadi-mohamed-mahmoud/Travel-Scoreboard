import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { randomUUID } from "crypto";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  });
}

function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.session?.userId) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
}

async function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = await storage.getUser(req.session.userId);
  if (!user?.isAdmin) {
    return res.status(403).json({ message: "Forbidden" });
  }
  return next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.set("trust proxy", 1);
  app.use(getSession());

  // === Auth API ===

  app.post(api.auth.sendOtp.path, async (req, res) => {
    try {
      const input = api.auth.sendOtp.input.parse(req.body);
      const { identifier, type, flow } = input;

      // Check user existence based on flow
      const existingUser = type === 'email' 
        ? await storage.getUserByEmail(identifier)
        : await storage.getUserByPhone(identifier);

      if (flow === 'login') {
        // For login, user must exist
        if (!existingUser) {
          return res.status(404).json({ message: 'Account not found. Please register first.' });
        }
      } else if (flow === 'register') {
        // For registration, user must NOT exist
        if (existingUser) {
          return res.status(409).json({ message: 'Account already exists. Please login instead.' });
        }
      }

      const code = generateOtp();
      await storage.createOtp(identifier, code, type);

      console.log(`OTP for ${identifier}: ${code}`);

      res.json({ 
        success: true, 
        message: type === 'email' 
          ? 'Verification code sent to your email' 
          : 'Verification code sent to your WhatsApp',
        ...(process.env.NODE_ENV !== 'production' && { code })
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error('Send OTP error:', err);
      res.status(500).json({ message: 'Failed to send verification code' });
    }
  });

  app.post(api.auth.verifyOtp.path, async (req, res) => {
    try {
      const input = api.auth.verifyOtp.input.parse(req.body);
      const { identifier, code, flow, firstName, lastName, language } = input;

      const otp = await storage.verifyOtp(identifier, code);
      if (!otp) {
        return res.status(400).json({ message: 'Invalid or expired code' });
      }

      await storage.deleteOtp(otp.id);

      let user = otp.type === 'email' 
        ? await storage.getUserByEmail(identifier)
        : await storage.getUserByPhone(identifier);

      if (flow === 'login') {
        // For login, user must exist
        if (!user) {
          return res.status(404).json({ message: 'Account not found. Please register first.' });
        }
        // Update language preference if provided
        if (language) {
          user = await storage.updateUser(user.id, { language, isVerified: true });
        }
      } else if (flow === 'register') {
        // For registration, create new user
        if (user) {
          return res.status(409).json({ message: 'Account already exists. Please login instead.' });
        }
        const userId = randomUUID();
        user = await storage.upsertUser({
          id: userId,
          email: otp.type === 'email' ? identifier : undefined,
          phone: otp.type === 'whatsapp' ? identifier : undefined,
          firstName: firstName || null,
          lastName: lastName || null,
          language: language || 'en',
          isVerified: true,
        });
      }

      req.session.userId = user!.id;

      res.json({ success: true, user });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error('Verify OTP error:', err);
      res.status(500).json({ message: 'Verification failed' });
    }
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session?.userId) {
      return res.json(null);
    }
    const user = await storage.getUser(req.session.userId);
    res.json(user || null);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ success: false });
      }
      res.clearCookie('connect.sid');
      res.json({ success: true });
    });
  });

  // === Users API ===
  
  app.get(api.users.list.path, isAdmin, async (req, res) => {
    const { search, sortBy, sortOrder } = req.query;
    const users = await storage.searchUsers(
      (search as string) || '',
      sortBy as 'score' | 'travelCount' | undefined,
      (sortOrder as 'asc' | 'desc') || 'desc'
    );
    res.json(users);
  });

  app.get(api.users.get.path, isAuthenticated, async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

  app.patch(api.users.update.path, isAuthenticated, async (req, res) => {
    const currentUser = await storage.getUser(req.session!.userId!);
    const targetId = req.params.id;

    if (targetId !== req.session!.userId && !currentUser?.isAdmin) {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const input = api.users.update.input.parse(req.body);
      
      if (!currentUser?.isAdmin) {
        delete (input as any).score;
        delete (input as any).travelCount;
        delete (input as any).isAdmin;
      }

      const targetUser = await storage.getUser(targetId);
      const previousValues = targetUser ? {
        firstName: targetUser.firstName,
        lastName: targetUser.lastName,
        email: targetUser.email,
        phone: targetUser.phone,
        score: targetUser.score,
        travelCount: targetUser.travelCount,
      } : null;

      const updated = await storage.updateUser(targetId, input);

      if (currentUser?.isAdmin) {
        await storage.logAdminActivity(
          currentUser.id,
          'UPDATE_USER',
          targetId,
          `Updated user ${updated.firstName || updated.email || updated.phone}`,
          previousValues,
          input
        );
      }

      res.json(updated);
    } catch (e) {
      res.status(404).json({ message: "User not found" });
    }
  });

  // === Admin API ===

  app.get('/api/admin/stats', isAdmin, async (req, res) => {
    const stats = await storage.getAdminStats();
    res.json(stats);
  });

  app.get('/api/admin/activity', isAdmin, async (req, res) => {
    const currentAdminId = req.session!.userId!;
    const logs = await storage.getAdminActivityLogs(currentAdminId);
    res.json(logs);
  });

  // === App Settings API ===

  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getAppSettings();
    res.json(settings || null);
  });

  app.patch(api.settings.update.path, isAdmin, async (req, res) => {
    try {
      const input = api.settings.update.input.parse(req.body);
      
      // Sanitize empty strings to null
      const sanitized = {
        logoUrl: input.logoUrl?.trim() || null,
        supportEmail: input.supportEmail?.trim() || null,
        supportWhatsApp: input.supportWhatsApp?.trim() || null,
      };
      
      const updated = await storage.updateAppSettings(sanitized);
      
      const adminId = req.session!.userId!;
      await storage.logAdminActivity(
        adminId,
        'UPDATE_SETTINGS',
        undefined,
        'Updated app settings',
        undefined,
        input
      );
      
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error('Update settings error:', err);
      res.status(500).json({ message: 'Failed to update settings' });
    }
  });

  // Register object storage routes for file uploads
  registerObjectStorageRoutes(app);

  return httpServer;
}
