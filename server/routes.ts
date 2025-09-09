import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, getSession } from "./replitAuth.local";
import { insertBotSchema, insertBotQnASchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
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

  // Bot management routes
  app.get("/api/bots", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bots = await storage.getUserBots(userId);
      res.json(bots);
    } catch (error) {
      console.error("Error fetching bots:", error);
      res.status(500).json({ message: "Failed to fetch bots" });
    }
  });

  app.post("/api/bots", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const botData = insertBotSchema.parse(req.body);
      const bot = await storage.createBot(userId, botData);
      res.status(201).json(bot);
    } catch (error) {
      console.error("Error creating bot:", error);
      res.status(400).json({ message: "Failed to create bot" });
    }
  });

  app.put("/api/bots/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const botId = req.params.id;
      const botData = insertBotSchema.partial().parse(req.body);
      const bot = await storage.updateBot(botId, userId, botData);
      
      if (!bot) {
        return res.status(404).json({ message: "Bot not found" });
      }
      
      res.json(bot);
    } catch (error) {
      console.error("Error updating bot:", error);
      res.status(400).json({ message: "Failed to update bot" });
    }
  });

  app.delete("/api/bots/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const botId = req.params.id;
      const success = await storage.deleteBot(botId, userId);
      
      if (!success) {
        return res.status(404).json({ message: "Bot not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting bot:", error);
      res.status(500).json({ message: "Failed to delete bot" });
    }
  });

  // Bot Q&A management routes
  app.get("/api/bots/:botId/qnas", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const botId = req.params.botId;
      const qnas = await storage.getBotQnAs(botId, userId);
      res.json(qnas);
    } catch (error) {
      console.error("Error fetching bot Q&As:", error);
      res.status(500).json({ message: "Failed to fetch bot Q&As" });
    }
  });

  app.post("/api/bots/:botId/qnas", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const botId = req.params.botId;
      const qnaData = insertBotQnASchema.parse({ ...req.body, botId });
      const qna = await storage.createBotQnA(qnaData, userId);
      res.status(201).json(qna);
    } catch (error) {
      console.error("Error creating bot Q&A:", error);
      res.status(400).json({ message: "Failed to create bot Q&A" });
    }
  });

  app.put("/api/bots/:botId/qnas/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const qnaId = req.params.id;
      const qnaData = insertBotQnASchema.partial().parse(req.body);
      const qna = await storage.updateBotQnA(qnaId, userId, qnaData);
      
      if (!qna) {
        return res.status(404).json({ message: "Q&A not found" });
      }
      
      res.json(qna);
    } catch (error) {
      console.error("Error updating bot Q&A:", error);
      res.status(400).json({ message: "Failed to update bot Q&A" });
    }
  });

  app.delete("/api/bots/:botId/qnas/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const qnaId = req.params.id;
      const success = await storage.deleteBotQnA(qnaId, userId);
      
      if (!success) {
        return res.status(404).json({ message: "Q&A not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting bot Q&A:", error);
      res.status(500).json({ message: "Failed to delete bot Q&A" });
    }
  });

  // Bot interaction routes
  app.post("/api/bots/:botId/chat", async (req, res) => {
    try {
      const botId = req.params.botId;
      const { message } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }
      
      const startTime = Date.now();
      const answer = await storage.findBotAnswer(botId, message);
      const responseTime = Date.now() - startTime;
      
      const response = answer || "Üzgünüm, bu soruya henüz cevap verebilecek bilgiye sahip değilim. Lütfen daha spesifik bir soru sorun veya daha sonra tekrar deneyin.";
      
      // Log the conversation
      await storage.createBotConversation({
        botId,
        userMessage: message,
        botResponse: response,
        responseTime,
        matched: !!answer,
      });
      
      res.json({ response, responseTime, matched: !!answer });
    } catch (error) {
      console.error("Error processing chat:", error);
      res.status(500).json({ message: "Failed to process chat" });
    }
  });

  // Analytics routes
  app.get("/api/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getBotStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/bots/:botId/conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const botId = req.params.botId;
      const limit = parseInt(req.query.limit as string) || 50;
      const conversations = await storage.getBotConversations(botId, userId, limit);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  // Integration code generation
  app.get("/api/bots/:botId/embed-code", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const botId = req.params.botId;
      const { type } = req.query;
      
      // Verify bot belongs to user
      const bot = await storage.getBot(botId, userId);
      if (!bot) {
        return res.status(404).json({ message: "Bot not found" });
      }
      
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      
      let embedCode = '';
      
      switch (type) {
        case 'wordpress':
          embedCode = `<script src="${baseUrl}/widget.js" data-bot-id="${botId}"></script>`;
          break;
        case 'jivo':
          embedCode = `<script>window.spaceBotConfig = {botId: '${botId}', apiUrl: '${baseUrl}/api'};</script>\n<script src="${baseUrl}/jivo-integration.js"></script>`;
          break;
        case 'html':
          embedCode = `<div id="spacebot-widget"></div>\n<script src="${baseUrl}/widget.js"></script>\n<script>SpaceBot.init({container: '#spacebot-widget', botId: '${botId}', apiUrl: '${baseUrl}/api'});</script>`;
          break;
        default:
          return res.status(400).json({ message: "Invalid embed type" });
      }
      
      res.json({ embedCode, botId, type });
    } catch (error) {
      console.error("Error generating embed code:", error);
      res.status(500).json({ message: "Failed to generate embed code" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
