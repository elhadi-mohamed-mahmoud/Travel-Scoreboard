import { users, otpCodes, adminActivityLogs, appSettings, travelBookings, type User, type UpsertUser, type OtpCode, type AdminActivityLog, type AppSettings, type TravelBooking, type InsertTravelBooking } from "@shared/models/auth";
import { db } from "./db";
import { eq, desc, and, gt, sql, or, ilike, asc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  createOtp(identifier: string, code: string, type: string): Promise<OtpCode>;
  verifyOtp(identifier: string, code: string): Promise<OtpCode | undefined>;
  deleteOtp(id: number): Promise<void>;
  getAdminStats(): Promise<{ totalUsers: number; totalTravels: number }>;
  logAdminActivity(adminId: string, action: string, targetUserId?: string, description?: string, previousValues?: any, newValues?: any): Promise<AdminActivityLog>;
  getAdminActivityLogs(adminId?: string): Promise<AdminActivityLog[]>;
  searchUsers(query: string, sortBy?: 'score' | 'travelCount', sortOrder?: 'asc' | 'desc'): Promise<User[]>;
  getAppSettings(): Promise<AppSettings | undefined>;
  updateAppSettings(updates: Partial<AppSettings>): Promise<AppSettings>;
  createTravelBooking(booking: InsertTravelBooking): Promise<TravelBooking>;
  getUserBookings(userId: string): Promise<TravelBooking[]>;
  updateTravelBooking(id: string, updates: Partial<TravelBooking>): Promise<TravelBooking>;
  deleteTravelBooking(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async recalculateAllUsersTravelCounts(): Promise<void> {
    const allUsers = await this.getAllUsers();
    for (const user of allUsers) {
      await this.recalculateUserTravelCount(user.id);
    }
  }

  async searchUsers(query: string, sortBy?: 'score' | 'travelCount', sortOrder: 'asc' | 'desc' = 'desc'): Promise<User[]> {
    const searchPattern = `%${query}%`;
    
    let orderByClause;
    if (sortBy === 'score') {
      orderByClause = sortOrder === 'asc' ? asc(users.score) : desc(users.score);
    } else if (sortBy === 'travelCount') {
      orderByClause = sortOrder === 'asc' ? asc(users.travelCount) : desc(users.travelCount);
    } else {
      orderByClause = desc(users.createdAt);
    }

    if (!query) {
      return await db.select().from(users).orderBy(orderByClause);
    }

    return await db
      .select()
      .from(users)
      .where(
        or(
          ilike(users.firstName, searchPattern),
          ilike(users.lastName, searchPattern),
          ilike(users.email, searchPattern),
          ilike(users.phone, searchPattern)
        )
      )
      .orderBy(orderByClause);
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async createOtp(identifier: string, code: string, type: string): Promise<OtpCode> {
    await db.delete(otpCodes).where(eq(otpCodes.identifier, identifier));
    
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const [otp] = await db.insert(otpCodes).values({
      identifier,
      code,
      type,
      expiresAt,
    }).returning();
    return otp;
  }

  async verifyOtp(identifier: string, code: string): Promise<OtpCode | undefined> {
    const [otp] = await db
      .select()
      .from(otpCodes)
      .where(
        and(
          eq(otpCodes.identifier, identifier),
          eq(otpCodes.code, code),
          gt(otpCodes.expiresAt, new Date())
        )
      );
    return otp;
  }

  async deleteOtp(id: number): Promise<void> {
    await db.delete(otpCodes).where(eq(otpCodes.id, id));
  }

  async getAdminStats(): Promise<{ totalUsers: number; totalTravels: number }> {
    const [result] = await db
      .select({
        totalUsers: sql<number>`count(*)::int`,
        totalTravels: sql<number>`coalesce(sum(${users.travelCount}), 0)::int`,
      })
      .from(users);
    
    return {
      totalUsers: result?.totalUsers || 0,
      totalTravels: result?.totalTravels || 0,
    };
  }

  async logAdminActivity(
    adminId: string, 
    action: string, 
    targetUserId?: string, 
    description?: string, 
    previousValues?: any, 
    newValues?: any
  ): Promise<AdminActivityLog> {
    const [log] = await db
      .insert(adminActivityLogs)
      .values({
        adminId,
        action,
        targetUserId,
        description,
        previousValues,
        newValues,
      })
      .returning();
    return log;
  }

  async getAdminActivityLogs(adminId?: string): Promise<AdminActivityLog[]> {
    if (adminId) {
      return await db
        .select()
        .from(adminActivityLogs)
        .where(eq(adminActivityLogs.adminId, adminId))
        .orderBy(desc(adminActivityLogs.createdAt))
        .limit(100);
    }
    return await db
      .select()
      .from(adminActivityLogs)
      .orderBy(desc(adminActivityLogs.createdAt))
      .limit(100);
  }

  async getAppSettings(): Promise<AppSettings | undefined> {
    const [settings] = await db.select().from(appSettings).limit(1);
    return settings;
  }

  async updateAppSettings(updates: Partial<AppSettings>): Promise<AppSettings> {
    const existing = await this.getAppSettings();
    
    if (existing) {
      const [updated] = await db
        .update(appSettings)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(appSettings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(appSettings)
        .values({ ...updates, updatedAt: new Date() })
        .returning();
      return created;
    }
  }

  async recalculateUserTravelCount(userId: string): Promise<void> {
    const bookings = await this.getUserBookings(userId);
    const travelCount = bookings.filter(booking => booking.status !== 'cancelled').length;
    await this.updateUser(userId, { travelCount });
  }

  async createTravelBooking(booking: InsertTravelBooking): Promise<TravelBooking> {
    const [created] = await db
      .insert(travelBookings)
      .values(booking)
      .returning();
    
    // Recalculate travel count if booking is not cancelled
    if (created.status !== 'cancelled') {
      await this.recalculateUserTravelCount(created.userId);
    }
    
    return created;
  }

  async getUserBookings(userId: string): Promise<TravelBooking[]> {
    return await db
      .select()
      .from(travelBookings)
      .where(eq(travelBookings.userId, userId))
      .orderBy(desc(travelBookings.departureAt));
  }

  async updateTravelBooking(id: string, updates: Partial<TravelBooking>): Promise<TravelBooking> {
    const [updated] = await db
      .update(travelBookings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(travelBookings.id, id))
      .returning();
    
    // Always recalculate travel count when booking is updated
    // (status changes can affect whether it's counted or not)
    await this.recalculateUserTravelCount(updated.userId);
    
    return updated;
  }

  async deleteTravelBooking(id: string): Promise<void> {
    // Get the booking before deletion to get userId
    const [booking] = await db
      .select()
      .from(travelBookings)
      .where(eq(travelBookings.id, id));
    
    await db.delete(travelBookings).where(eq(travelBookings.id, id));
    
    // Recalculate travel count if booking existed and wasn't cancelled
    if (booking && booking.status !== 'cancelled') {
      await this.recalculateUserTravelCount(booking.userId);
    }
  }
}

export const storage = new DatabaseStorage();
export const authStorage = storage;
