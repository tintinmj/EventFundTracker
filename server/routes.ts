import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContributorSchema, insertContributionSchema } from "@shared/schema";
import { z } from "zod";

// Twilio setup for WhatsApp messaging
const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_SID || "";
const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN || process.env.TWILIO_TOKEN || "";
const twilioWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER || "whatsapp:+14155238886";

let twilioClient: any = null;
if (twilioAccountSid && twilioAuthToken) {
  try {
    const twilio = require('twilio');
    twilioClient = twilio(twilioAccountSid, twilioAuthToken);
  } catch (error) {
    console.warn("Twilio SDK not available, WhatsApp messages will be logged instead");
  }
}

async function sendWhatsAppMessage(to: string, name: string, amount: string, date: string, billNumber: string) {
  const message = `Dear ${name}, thank you for your generous donation of ₹${amount} received on ${new Date(date).toLocaleDateString('en-IN')}. Bill No: ${billNumber}. Your contribution helps us organize meaningful events. Thank you!`;
  
  if (twilioClient) {
    try {
      const response = await twilioClient.messages.create({
        from: twilioWhatsAppNumber,
        to: `whatsapp:+91${to}`,
        body: message,
      });
      console.log(`WhatsApp message sent successfully: ${response.sid}`);
      return { success: true, messageId: response.sid };
    } catch (error: any) {
      console.error("Failed to send WhatsApp message:", error);
      return { success: false, error: error.message };
    }
  } else {
    console.log(`WhatsApp message would be sent to +91${to}: ${message}`);
    return { success: true, messageId: "simulated" };
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get contributors with history
  app.get("/api/contributors", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const search = req.query.search as string;

      let contributors;
      if (search) {
        contributors = await storage.searchContributors(search);
      } else {
        contributors = await storage.getContributorsWithHistory(limit, offset);
      }

      res.json(contributors);
    } catch (error) {
      console.error("Failed to fetch contributors:", error);
      res.status(500).json({ message: "Failed to fetch contributors" });
    }
  });

  // Get recent contributions
  app.get("/api/contributions/recent", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const contributions = await storage.getRecentContributions(limit);
      res.json(contributions);
    } catch (error) {
      console.error("Failed to fetch recent contributions:", error);
      res.status(500).json({ message: "Failed to fetch recent contributions" });
    }
  });

  // Get today's stats
  app.get("/api/stats/today", async (req, res) => {
    try {
      const stats = await storage.getTodayStats();
      res.json(stats);
    } catch (error) {
      console.error("Failed to fetch today's stats:", error);
      res.status(500).json({ message: "Failed to fetch today's stats" });
    }
  });

  // Create new contribution
  app.post("/api/contributions", async (req, res) => {
    try {
      // Validate contributor data
      const contributorData = insertContributorSchema.parse({
        name: req.body.name,
        phoneNumber: req.body.phoneNumber,
        address: req.body.address,
      });
      
      // Validate contribution data (only amount is needed)
      const contributionData = insertContributionSchema.parse({
        amount: req.body.amount,
      });

      // Check if contributor exists by phone number
      let contributor = await storage.getContributorByPhone(contributorData.phoneNumber);
      
      if (!contributor) {
        // Create new contributor
        contributor = await storage.createContributor(contributorData);
      } else {
        // Update existing contributor info if different
        if (contributor.name !== contributorData.name || contributor.address !== contributorData.address) {
          contributor = await storage.updateContributor(contributor.id, {
            name: contributorData.name,
            address: contributorData.address,
          });
        }
      }

      // Create contribution
      const contribution = await storage.createContribution({
        ...contributionData,
        contributorId: contributor.id,
      });

      // Send WhatsApp message
      const whatsAppResult = await sendWhatsAppMessage(
        contributor.phoneNumber,
        contributor.name,
        contribution.amount,
        contribution.date.toISOString(),
        contribution.billNumber
      );

      res.json({
        contribution,
        contributor,
        whatsAppSent: whatsAppResult.success,
        whatsAppMessageId: whatsAppResult.messageId,
      });
    } catch (error) {
      console.error("Failed to create contribution:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create contribution" });
      }
    }
  });

  // Get next bill number
  app.get("/api/bill-number/next", async (req, res) => {
    try {
      const billNumber = await storage.getNextBillNumber();
      res.json({ billNumber });
    } catch (error) {
      console.error("Failed to get next bill number:", error);
      res.status(500).json({ message: "Failed to get next bill number" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
