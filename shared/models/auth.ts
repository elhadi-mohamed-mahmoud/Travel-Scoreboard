import { sql } from "drizzle-orm";
import { index, jsonb, pgTable, timestamp, varchar, boolean, integer, text, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  phone: varchar("phone").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  language: varchar("language").default("en"),
  isAdmin: boolean("is_admin").default(false),
  isVerified: boolean("is_verified").default(false),
  score: integer("score").default(0),
  travelCount: integer("travel_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const otpCodes = pgTable("otp_codes", {
  id: serial("id").primaryKey(),
  identifier: varchar("identifier").notNull(),
  code: varchar("code").notNull(),
  type: varchar("type").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adminActivityLogs = pgTable("admin_activity_logs", {
  id: serial("id").primaryKey(),
  adminId: varchar("admin_id").notNull(),
  targetUserId: varchar("target_user_id"),
  action: varchar("action").notNull(),
  description: text("description"),
  previousValues: jsonb("previous_values"),
  newValues: jsonb("new_values"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const appSettings = pgTable("app_settings", {
  id: serial("id").primaryKey(),
  logoUrl: varchar("logo_url"),
  supportEmail: varchar("support_email"),
  supportWhatsApp: varchar("support_whatsapp"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const travelBookings = pgTable("travel_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  origin: varchar("origin").notNull(),
  destination: varchar("destination").notNull(),
  departureAt: timestamp("departure_at").notNull(),
  arrivalAt: timestamp("arrival_at").notNull(),
  airline: varchar("airline"),
  flightNumber: varchar("flight_number"),
  bookingReference: varchar("booking_reference"),
  seatClass: varchar("seat_class"),
  notes: text("notes"),
  status: varchar("status").default("scheduled"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  phone: true,
  firstName: true,
  lastName: true,
  language: true,
});

export const insertOtpSchema = createInsertSchema(otpCodes).pick({
  identifier: true,
  code: true,
  type: true,
});

export const insertTravelBookingSchema = createInsertSchema(travelBookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type OtpCode = typeof otpCodes.$inferSelect;
export type InsertOtp = z.infer<typeof insertOtpSchema>;
export type AdminActivityLog = typeof adminActivityLogs.$inferSelect;
export type AppSettings = typeof appSettings.$inferSelect;
export type TravelBooking = typeof travelBookings.$inferSelect;
export type InsertTravelBooking = z.infer<typeof insertTravelBookingSchema>;
