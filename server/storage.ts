import {
  users,
  volunteers,
  donors,
  needyRequests,
  events,
  alerts,
  otpVerifications,
  type User,
  type UpsertUser,
  type Volunteer,
  type InsertVolunteer,
  type Donor,
  type InsertDonor,
  type NeedyRequest,
  type InsertNeedyRequest,
  type Event,
  type InsertEvent,
  type Alert,
  type InsertAlert,
  type OtpVerification,
  type InsertOtpVerification,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, ilike, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserRole(id: string, role: string): Promise<User | undefined>;

  createVolunteer(data: InsertVolunteer): Promise<Volunteer>;
  getVolunteerByUserId(userId: string): Promise<Volunteer | undefined>;
  getVolunteersByCity(city: string): Promise<Volunteer[]>;
  updateVolunteer(id: string, data: Partial<Volunteer>): Promise<Volunteer | undefined>;

  createDonor(data: InsertDonor): Promise<Donor>;
  getDonorByUserId(userId: string): Promise<Donor | undefined>;
  getDonorsByTypeAndCity(type: string, city: string): Promise<Donor[]>;
  updateDonor(id: string, data: Partial<Donor>): Promise<Donor | undefined>;

  createNeedyRequest(data: InsertNeedyRequest): Promise<NeedyRequest>;
  getNeedyRequestsByUserId(userId: string): Promise<NeedyRequest[]>;
  getNeedyRequest(id: string): Promise<NeedyRequest | undefined>;
  updateNeedyRequest(id: string, data: Partial<NeedyRequest>): Promise<NeedyRequest | undefined>;

  createEvent(data: InsertEvent): Promise<Event>;
  getEventsByVolunteerId(volunteerId: string): Promise<Event[]>;
  getEventsByDonorId(donorId: string): Promise<Event[]>;
  getEventWithRequest(eventId: string): Promise<(Event & { request?: NeedyRequest }) | undefined>;
  updateEvent(id: string, data: Partial<Event>): Promise<Event | undefined>;

  createAlert(data: InsertAlert): Promise<Alert>;
  getAlertsByRecipientId(recipientId: string): Promise<Alert[]>;
  updateAlert(id: string, data: Partial<Alert>): Promise<Alert | undefined>;

  createOtpVerification(data: InsertOtpVerification): Promise<OtpVerification>;
  getOtpVerification(phone: string, code: string): Promise<OtpVerification | undefined>;
  verifyOtp(id: string): Promise<OtpVerification | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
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

  async updateUserRole(id: string, role: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role: role as any, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async createVolunteer(data: InsertVolunteer): Promise<Volunteer> {
    const [volunteer] = await db.insert(volunteers).values(data).returning();
    await this.updateUserRole(data.userId, "volunteer");
    return volunteer;
  }

  async getVolunteerByUserId(userId: string): Promise<Volunteer | undefined> {
    const [volunteer] = await db
      .select()
      .from(volunteers)
      .where(eq(volunteers.userId, userId));
    return volunteer;
  }

  async getVolunteersByCity(city: string): Promise<Volunteer[]> {
    return await db
      .select()
      .from(volunteers)
      .where(
        and(
          ilike(volunteers.city, `%${city}%`),
          eq(volunteers.isAvailable, true)
        )
      );
  }

  async updateVolunteer(
    id: string,
    data: Partial<Volunteer>
  ): Promise<Volunteer | undefined> {
    const [volunteer] = await db
      .update(volunteers)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(volunteers.id, id))
      .returning();
    return volunteer;
  }

  async createDonor(data: InsertDonor): Promise<Donor> {
    const [donor] = await db.insert(donors).values(data).returning();
    await this.updateUserRole(data.userId, "donor");
    return donor;
  }

  async getDonorByUserId(userId: string): Promise<Donor | undefined> {
    const [donor] = await db
      .select()
      .from(donors)
      .where(eq(donors.userId, userId));
    return donor;
  }

  async getDonorsByTypeAndCity(type: string, city: string): Promise<Donor[]> {
    return await db
      .select()
      .from(donors)
      .where(
        and(
          eq(donors.donationType, type as any),
          ilike(donors.city, `%${city}%`),
          eq(donors.isAvailable, true)
        )
      );
  }

  async updateDonor(id: string, data: Partial<Donor>): Promise<Donor | undefined> {
    const [donor] = await db
      .update(donors)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(donors.id, id))
      .returning();
    return donor;
  }

  async createNeedyRequest(data: InsertNeedyRequest): Promise<NeedyRequest> {
    const [request] = await db.insert(needyRequests).values(data).returning();
    return request;
  }

  async getNeedyRequestsByUserId(userId: string): Promise<NeedyRequest[]> {
    return await db
      .select()
      .from(needyRequests)
      .where(eq(needyRequests.userId, userId))
      .orderBy(desc(needyRequests.createdAt));
  }

  async getNeedyRequest(id: string): Promise<NeedyRequest | undefined> {
    const [request] = await db
      .select()
      .from(needyRequests)
      .where(eq(needyRequests.id, id));
    return request;
  }

  async updateNeedyRequest(
    id: string,
    data: Partial<NeedyRequest>
  ): Promise<NeedyRequest | undefined> {
    const [request] = await db
      .update(needyRequests)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(needyRequests.id, id))
      .returning();
    return request;
  }

  async createEvent(data: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(data).returning();
    return event;
  }

  async getEventsByVolunteerId(volunteerId: string): Promise<Event[]> {
    return await db
      .select()
      .from(events)
      .where(eq(events.volunteerId, volunteerId))
      .orderBy(desc(events.createdAt));
  }

  async getEventsByDonorId(donorId: string): Promise<Event[]> {
    return await db
      .select()
      .from(events)
      .where(eq(events.donorId, donorId))
      .orderBy(desc(events.createdAt));
  }

  async getEventWithRequest(eventId: string): Promise<(Event & { request?: NeedyRequest }) | undefined> {
    const [event] = await db
      .select()
      .from(events)
      .where(eq(events.id, eventId));
    
    if (!event) return undefined;

    const [request] = await db
      .select()
      .from(needyRequests)
      .where(eq(needyRequests.id, event.requestId));

    return { ...event, request };
  }

  async updateEvent(id: string, data: Partial<Event>): Promise<Event | undefined> {
    const [event] = await db
      .update(events)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return event;
  }

  async createAlert(data: InsertAlert): Promise<Alert> {
    const [alert] = await db.insert(alerts).values(data).returning();
    return alert;
  }

  async getAlertsByRecipientId(recipientId: string): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(eq(alerts.recipientId, recipientId))
      .orderBy(desc(alerts.createdAt));
  }

  async updateAlert(id: string, data: Partial<Alert>): Promise<Alert | undefined> {
    const [alert] = await db
      .update(alerts)
      .set(data)
      .where(eq(alerts.id, id))
      .returning();
    return alert;
  }

  async createOtpVerification(data: InsertOtpVerification): Promise<OtpVerification> {
    const [otp] = await db.insert(otpVerifications).values(data).returning();
    return otp;
  }

  async getOtpVerification(phone: string, code: string): Promise<OtpVerification | undefined> {
    const [otp] = await db
      .select()
      .from(otpVerifications)
      .where(
        and(
          eq(otpVerifications.phone, phone),
          eq(otpVerifications.otpCode, code),
          eq(otpVerifications.verified, false)
        )
      );
    return otp;
  }

  async verifyOtp(id: string): Promise<OtpVerification | undefined> {
    const [otp] = await db
      .update(otpVerifications)
      .set({ verified: true })
      .where(eq(otpVerifications.id, id))
      .returning();
    return otp;
  }
}

export const storage = new DatabaseStorage();
