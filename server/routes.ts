import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertBatchSchema, 
  insertSubjectSchema, 
  insertVideoSchema,
  insertWhitelistedEmailSchema,
  insertUserProgressSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if user email is whitelisted
      const isWhitelisted = await storage.isEmailWhitelisted(user.email!);
      if (!isWhitelisted) {
        return res.status(403).json({ message: "Access denied. Contact administrator." });
      }

      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Batch routes
  app.get("/api/batches", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Access denied" });
      }

      const batches = await storage.getBatches();
      res.json(batches);
    } catch (error) {
      console.error("Error fetching batches:", error);
      res.status(500).json({ message: "Failed to fetch batches" });
    }
  });

  app.post("/api/batches", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Only allow admin users (you can implement admin check here)
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const batchData = insertBatchSchema.parse(req.body);
      const batch = await storage.createBatch(batchData);
      res.json(batch);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid batch data", errors: error.errors });
      }
      console.error("Error creating batch:", error);
      res.status(500).json({ message: "Failed to create batch" });
    }
  });

  // Subject routes
  app.get("/api/batches/:batchId/subjects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { batchId } = req.params;
      const subjects = await storage.getSubjectsByBatch(batchId);
      res.json(subjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.post("/api/subjects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const subjectData = insertSubjectSchema.parse(req.body);
      const subject = await storage.createSubject(subjectData);
      res.json(subject);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid subject data", errors: error.errors });
      }
      console.error("Error creating subject:", error);
      res.status(500).json({ message: "Failed to create subject" });
    }
  });

  // Video routes
  app.get("/api/subjects/:subjectId/videos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { subjectId } = req.params;
      const videos = await storage.getVideosBySubject(subjectId);
      res.json(videos);
    } catch (error) {
      console.error("Error fetching videos:", error);
      res.status(500).json({ message: "Failed to fetch videos" });
    }
  });

  app.post("/api/videos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const videoData = insertVideoSchema.parse(req.body);
      const video = await storage.createVideo(videoData);
      res.json(video);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid video data", errors: error.errors });
      }
      console.error("Error creating video:", error);
      res.status(500).json({ message: "Failed to create video" });
    }
  });

  // User progress routes
  app.get("/api/progress/:videoId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { videoId } = req.params;
      const progress = await storage.getUserProgress(userId, videoId);
      res.json(progress || { completed: false, watchTimeSeconds: 0 });
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.post("/api/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Access denied" });
      }

      const progressData = insertUserProgressSchema.parse({
        ...req.body,
        userId,
      });
      
      const progress = await storage.updateUserProgress(progressData);
      res.json(progress);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid progress data", errors: error.errors });
      }
      console.error("Error updating progress:", error);
      res.status(500).json({ message: "Failed to update progress" });
    }
  });

  // Admin routes
  app.get("/api/admin/whitelist", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user is admin (implement your admin logic here)
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const emails = await storage.getWhitelistedEmails();
      res.json(emails);
    } catch (error) {
      console.error("Error fetching whitelist:", error);
      res.status(500).json({ message: "Failed to fetch whitelist" });
    }
  });

  app.post("/api/admin/whitelist", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const emailData = insertWhitelistedEmailSchema.parse(req.body);
      const email = await storage.addWhitelistedEmail(emailData);
      res.json(email);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid email data", errors: error.errors });
      }
      console.error("Error adding email to whitelist:", error);
      res.status(500).json({ message: "Failed to add email to whitelist" });
    }
  });

  // Ad settings routes
  app.get("/api/admin/ads", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const settings = await storage.getAdSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching ad settings:", error);
      res.status(500).json({ message: "Failed to fetch ad settings" });
    }
  });

  app.patch("/api/admin/ads", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !(await storage.isEmailWhitelisted(user.email!))) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const settings = await storage.updateAdSettings(req.body);
      res.json(settings);
    } catch (error) {
      console.error("Error updating ad settings:", error);
      res.status(500).json({ message: "Failed to update ad settings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
