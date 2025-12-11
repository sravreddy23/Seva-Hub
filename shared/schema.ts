import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["volunteer", "donor", "needy"]);
export const donationTypeEnum = pgEnum("donation_type", ["blood", "liver", "kidney", "plasma"]);
export const bloodGroupEnum = pgEnum("blood_group", ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);
export const requestStatusEnum = pgEnum("request_status", ["pending", "matched", "in_progress", "completed", "cancelled"]);
export const alertStatusEnum = pgEnum("alert_status", ["pending", "sent", "read", "responded"]);
export const eventStatusEnum = pgEnum("event_status", ["scheduled", "in_progress", "completed", "cancelled"]);

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table - Replit Auth compatible
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  phone: varchar("phone"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role"),
  isPhoneVerified: boolean("is_phone_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// OTP verifications table
export const otpVerifications = pgTable("otp_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  phone: varchar("phone").notNull(),
  otpCode: varchar("otp_code", { length: 6 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Volunteers table
export const volunteers = pgTable("volunteers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  email: varchar("email").notNull(),
  phone: varchar("phone").notNull(),
  city: varchar("city").notNull(),
  emergencyContactName: varchar("emergency_contact_name").notNull(),
  emergencyContactPhone: varchar("emergency_contact_phone").notNull(),
  governmentId: varchar("government_id").notNull(),
  isAvailable: boolean("is_available").default(true),
  eventsCompleted: integer("events_completed").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Donors table
export const donors = pgTable("donors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  email: varchar("email").notNull(),
  phone: varchar("phone").notNull(),
  donationType: donationTypeEnum("donation_type").notNull(),
  bloodGroup: bloodGroupEnum("blood_group").notNull(),
  city: varchar("city").notNull(),
  emergencyContactName: varchar("emergency_contact_name").notNull(),
  emergencyContactPhone: varchar("emergency_contact_phone").notNull(),
  governmentId: varchar("government_id").notNull(),
  selfDeclaration: text("self_declaration").notNull(),
  isAvailable: boolean("is_available").default(true),
  donationsCompleted: integer("donations_completed").default(0),
  lastDonationDate: timestamp("last_donation_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Needy requests table
export const needyRequests = pgTable("needy_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  age: integer("age").notNull(),
  purpose: varchar("purpose").notNull(), // "volunteer" or "donor"
  requirementType: donationTypeEnum("requirement_type"),
  location: varchar("location").notNull(),
  contactName: varchar("contact_name").notNull(),
  contactPhone: varchar("contact_phone").notNull(),
  reason: text("reason"),
  status: requestStatusEnum("status").default("pending"),
  matchedCount: integer("matched_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Events table
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id").references(() => needyRequests.id).notNull(),
  volunteerId: varchar("volunteer_id").references(() => volunteers.id),
  donorId: varchar("donor_id").references(() => donors.id),
  status: eventStatusEnum("status").default("scheduled"),
  scheduledDate: timestamp("scheduled_date"),
  completedDate: timestamp("completed_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Alerts table
export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id").references(() => needyRequests.id).notNull(),
  recipientId: varchar("recipient_id").notNull(),
  recipientType: varchar("recipient_type").notNull(), // "volunteer" or "donor"
  message: text("message").notNull(),
  status: alertStatusEnum("status").default("pending"),
  sentAt: timestamp("sent_at"),
  readAt: timestamp("read_at"),
  respondedAt: timestamp("responded_at"),
  response: varchar("response"), // "accepted" or "declined"
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  volunteers: many(volunteers),
  donors: many(donors),
  needyRequests: many(needyRequests),
  otpVerifications: many(otpVerifications),
}));

export const volunteersRelations = relations(volunteers, ({ one, many }) => ({
  user: one(users, { fields: [volunteers.userId], references: [users.id] }),
  events: many(events),
}));

export const donorsRelations = relations(donors, ({ one, many }) => ({
  user: one(users, { fields: [donors.userId], references: [users.id] }),
  events: many(events),
}));

export const needyRequestsRelations = relations(needyRequests, ({ one, many }) => ({
  user: one(users, { fields: [needyRequests.userId], references: [users.id] }),
  events: many(events),
  alerts: many(alerts),
}));

export const eventsRelations = relations(events, ({ one }) => ({
  request: one(needyRequests, { fields: [events.requestId], references: [needyRequests.id] }),
  volunteer: one(volunteers, { fields: [events.volunteerId], references: [volunteers.id] }),
  donor: one(donors, { fields: [events.donorId], references: [donors.id] }),
}));

export const alertsRelations = relations(alerts, ({ one }) => ({
  request: one(needyRequests, { fields: [alerts.requestId], references: [needyRequests.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVolunteerSchema = createInsertSchema(volunteers).omit({
  id: true,
  eventsCompleted: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDonorSchema = createInsertSchema(donors).omit({
  id: true,
  donationsCompleted: true,
  lastDonationDate: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNeedyRequestSchema = createInsertSchema(needyRequests).omit({
  id: true,
  status: true,
  matchedCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
});

export const insertOtpVerificationSchema = createInsertSchema(otpVerifications).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Volunteer = typeof volunteers.$inferSelect;
export type InsertVolunteer = z.infer<typeof insertVolunteerSchema>;

export type Donor = typeof donors.$inferSelect;
export type InsertDonor = z.infer<typeof insertDonorSchema>;

export type NeedyRequest = typeof needyRequests.$inferSelect;
export type InsertNeedyRequest = z.infer<typeof insertNeedyRequestSchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;

export type OtpVerification = typeof otpVerifications.$inferSelect;
export type InsertOtpVerification = z.infer<typeof insertOtpVerificationSchema>;
