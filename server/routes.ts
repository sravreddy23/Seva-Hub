import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertVolunteerSchema,
  insertDonorSchema,
  insertNeedyRequestSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  await setupAuth(app);

  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get("/api/dashboard", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const volunteer = await storage.getVolunteerByUserId(userId);
      const donor = await storage.getDonorByUserId(userId);
      const requests = await storage.getNeedyRequestsByUserId(userId);

      let role = "new";
      let alertRecipientId = userId;
      let eventsData: any[] = [];
      let alertsData: any[] = [];

      if (volunteer) {
        role = "volunteer";
        alertRecipientId = volunteer.id;
        const volunteerEvents = await storage.getEventsByVolunteerId(volunteer.id);
        eventsData = await Promise.all(
          volunteerEvents.map(async (e) => {
            const request = await storage.getNeedyRequest(e.requestId);
            return { ...e, request };
          })
        );
        alertsData = await storage.getAlertsByRecipientId(volunteer.id);
      } else if (donor) {
        role = "donor";
        alertRecipientId = donor.id;
        const donorEvents = await storage.getEventsByDonorId(donor.id);
        eventsData = await Promise.all(
          donorEvents.map(async (e) => {
            const request = await storage.getNeedyRequest(e.requestId);
            return { ...e, request };
          })
        );
        alertsData = await storage.getAlertsByRecipientId(donor.id);
      } else if (requests.length > 0) {
        role = "needy";
        alertsData = await storage.getAlertsByRecipientId(userId);
      }

      const completedEvents = eventsData.filter((e) => e.status === "completed").length;
      const upcomingEvents = eventsData.filter(
        (e) => e.status === "scheduled" || e.status === "in_progress"
      ).length;
      const pendingRequests = requests.filter((r) => r.status === "pending").length;

      res.json({
        role,
        user,
        volunteer,
        donor,
        requests,
        alerts: alertsData,
        events: eventsData,
        stats: {
          completed: role === "needy" ? requests.filter((r) => r.status === "completed").length : completedEvents,
          upcoming: upcomingEvents,
          pending: pendingRequests,
          alertsReceived: alertsData.length,
        },
      });
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  app.post("/api/volunteers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existingVolunteer = await storage.getVolunteerByUserId(userId);

      if (existingVolunteer) {
        return res.status(400).json({ message: "You are already registered as a volunteer" });
      }

      const validated = insertVolunteerSchema.parse({
        ...req.body,
        userId,
      });

      const volunteer = await storage.createVolunteer(validated);
      res.status(201).json(volunteer);
    } catch (error) {
      console.error("Error creating volunteer:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to register volunteer" });
    }
  });

  app.post("/api/donors", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existingDonor = await storage.getDonorByUserId(userId);

      if (existingDonor) {
        return res.status(400).json({ message: "You are already registered as a donor" });
      }

      const validated = insertDonorSchema.parse({
        ...req.body,
        userId,
      });

      const donor = await storage.createDonor(validated);
      res.status(201).json(donor);
    } catch (error) {
      console.error("Error creating donor:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to register donor" });
    }
  });

  app.post("/api/needy-requests", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      const validated = insertNeedyRequestSchema.parse({
        ...req.body,
        userId,
      });

      const request = await storage.createNeedyRequest(validated);

      await storage.updateUserRole(userId, "needy");

      let matchedHelpers: any[] = [];
      if (validated.purpose === "volunteer") {
        matchedHelpers = await storage.getVolunteersByCity(validated.location);
      } else if (validated.purpose === "donor" && validated.requirementType) {
        matchedHelpers = await storage.getDonorsByTypeAndCity(
          validated.requirementType,
          validated.location
        );
      }

      for (const helper of matchedHelpers) {
        const alertMessage =
          validated.purpose === "volunteer"
            ? `Volunteer support needed in ${validated.location}. ${validated.name} (Age: ${validated.age}) needs assistance.`
            : `${validated.requirementType?.toUpperCase()} donor needed in ${validated.location}. Patient: ${validated.name} (Age: ${validated.age}).`;

        await storage.createAlert({
          requestId: request.id,
          recipientId: helper.id,
          recipientType: validated.purpose === "volunteer" ? "volunteer" : "donor",
          message: alertMessage,
          status: "sent",
          sentAt: new Date(),
        });
      }

      if (matchedHelpers.length > 0) {
        await storage.updateNeedyRequest(request.id, {
          matchedCount: matchedHelpers.length,
          status: "matched",
        });
      }

      res.status(201).json({
        ...request,
        matchedCount: matchedHelpers.length,
      });
    } catch (error) {
      console.error("Error creating needy request:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to submit request" });
    }
  });

  app.post("/api/alerts/:alertId/respond", isAuthenticated, async (req: any, res) => {
    try {
      const { alertId } = req.params;
      const { response } = req.body;

      if (!["accepted", "declined"].includes(response)) {
        return res.status(400).json({ message: "Invalid response" });
      }

      const alert = await storage.updateAlert(alertId, {
        status: "responded",
        response,
        respondedAt: new Date(),
      });

      if (!alert) {
        return res.status(404).json({ message: "Alert not found" });
      }

      if (response === "accepted") {
        const request = await storage.getNeedyRequest(alert.requestId);
        if (request) {
          await storage.createEvent({
            requestId: alert.requestId,
            volunteerId: alert.recipientType === "volunteer" ? alert.recipientId : undefined,
            donorId: alert.recipientType === "donor" ? alert.recipientId : undefined,
            status: "scheduled",
            scheduledDate: new Date(),
          });

          await storage.updateNeedyRequest(alert.requestId, {
            status: "in_progress",
          });
        }
      }

      res.json(alert);
    } catch (error) {
      console.error("Error responding to alert:", error);
      res.status(500).json({ message: "Failed to respond to alert" });
    }
  });

  app.patch("/api/events/:eventId", isAuthenticated, async (req: any, res) => {
    try {
      const { eventId } = req.params;
      const { status } = req.body;

      const event = await storage.updateEvent(eventId, { status });

      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      if (status === "completed") {
        await storage.updateNeedyRequest(event.requestId, {
          status: "completed",
        });

        if (event.volunteerId) {
          const volunteer = await storage.getVolunteerByUserId(event.volunteerId);
          if (volunteer) {
            await storage.updateVolunteer(volunteer.id, {
              eventsCompleted: (volunteer.eventsCompleted || 0) + 1,
            });
          }
        }

        if (event.donorId) {
          const donor = await storage.getDonorByUserId(event.donorId);
          if (donor) {
            await storage.updateDonor(donor.id, {
              donationsCompleted: (donor.donationsCompleted || 0) + 1,
              lastDonationDate: new Date(),
            });
          }
        }
      }

      res.json(event);
    } catch (error) {
      console.error("Error updating event:", error);
      res.status(500).json({ message: "Failed to update event" });
    }
  });

  app.patch("/api/volunteers/:id/availability", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { isAvailable } = req.body;

      const volunteer = await storage.updateVolunteer(id, { isAvailable });

      if (!volunteer) {
        return res.status(404).json({ message: "Volunteer not found" });
      }

      res.json(volunteer);
    } catch (error) {
      console.error("Error updating availability:", error);
      res.status(500).json({ message: "Failed to update availability" });
    }
  });

  app.patch("/api/donors/:id/availability", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { isAvailable } = req.body;

      const donor = await storage.updateDonor(id, { isAvailable });

      if (!donor) {
        return res.status(404).json({ message: "Donor not found" });
      }

      res.json(donor);
    } catch (error) {
      console.error("Error updating availability:", error);
      res.status(500).json({ message: "Failed to update availability" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
