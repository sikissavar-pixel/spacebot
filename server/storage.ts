import {
  users,
  bots,
  botQnAs,
  botConversations,
  type User,
  type UpsertUser,
  type Bot,
  type InsertBot,
  type BotQnA,
  type InsertBotQnA,
  type BotConversation,
  type InsertBotConversation,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Bot operations
  getUserBots(userId: string): Promise<Bot[]>;
  createBot(userId: string, bot: InsertBot): Promise<Bot>;
  updateBot(id: string, userId: string, bot: Partial<InsertBot>): Promise<Bot | undefined>;
  deleteBot(id: string, userId: string): Promise<boolean>;
  getBot(id: string, userId: string): Promise<Bot | undefined>;
  
  // Bot Q&A operations
  getBotQnAs(botId: string, userId: string): Promise<BotQnA[]>;
  createBotQnA(qna: InsertBotQnA, userId: string): Promise<BotQnA>;
  updateBotQnA(id: string, userId: string, qna: Partial<InsertBotQnA>): Promise<BotQnA | undefined>;
  deleteBotQnA(id: string, userId: string): Promise<boolean>;
  
  // Bot conversation operations
  createBotConversation(conversation: InsertBotConversation): Promise<BotConversation>;
  getBotConversations(botId: string, userId: string, limit?: number): Promise<BotConversation[]>;
  
  // Analytics operations
  getBotStats(userId: string): Promise<{
    totalBots: number;
    activeBots: number;
    totalConversations: number;
    avgResponseTime: number;
    successRate: number;
  }>;
  
  // Bot interaction
  findBotAnswer(botId: string, question: string): Promise<string | null>;
}

export class DatabaseStorage implements IStorage {
  // User operations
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

  // Bot operations
  async getUserBots(userId: string): Promise<Bot[]> {
    return await db
      .select()
      .from(bots)
      .where(eq(bots.userId, userId))
      .orderBy(desc(bots.updatedAt));
  }

  async createBot(userId: string, bot: InsertBot): Promise<Bot> {
    const [newBot] = await db
      .insert(bots)
      .values({ ...bot, userId })
      .returning();
    return newBot;
  }

  async updateBot(id: string, userId: string, bot: Partial<InsertBot>): Promise<Bot | undefined> {
    const [updatedBot] = await db
      .update(bots)
      .set({ ...bot, updatedAt: new Date() })
      .where(and(eq(bots.id, id), eq(bots.userId, userId)))
      .returning();
    return updatedBot;
  }

  async deleteBot(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(bots)
      .where(and(eq(bots.id, id), eq(bots.userId, userId)));
    return (result.rowCount ?? 0) > 0;
  }

  async getBot(id: string, userId: string): Promise<Bot | undefined> {
    const [bot] = await db
      .select()
      .from(bots)
      .where(and(eq(bots.id, id), eq(bots.userId, userId)));
    return bot;
  }

  // Bot Q&A operations
  async getBotQnAs(botId: string, userId: string): Promise<BotQnA[]> {
    return await db
      .select()
      .from(botQnAs)
      .innerJoin(bots, eq(botQnAs.botId, bots.id))
      .where(and(eq(botQnAs.botId, botId), eq(bots.userId, userId)))
      .then(results => results.map(r => r.bot_qnas));
  }

  async createBotQnA(qna: InsertBotQnA, userId: string): Promise<BotQnA> {
    // Verify bot belongs to user
    const bot = await this.getBot(qna.botId, userId);
    if (!bot) {
      throw new Error("Bot not found or unauthorized");
    }
    
    const [newQnA] = await db
      .insert(botQnAs)
      .values(qna)
      .returning();
    return newQnA;
  }

  async updateBotQnA(id: string, userId: string, qna: Partial<InsertBotQnA>): Promise<BotQnA | undefined> {
    const [updatedQnA] = await db
      .update(botQnAs)
      .set({ ...qna, updatedAt: new Date() })
      .from(bots)
      .where(and(
        eq(botQnAs.id, id),
        eq(botQnAs.botId, bots.id),
        eq(bots.userId, userId)
      ))
      .returning();
    return updatedQnA;
  }

  async deleteBotQnA(id: string, userId: string): Promise<boolean> {
    // First verify the QnA belongs to a bot owned by the user
    const qna = await db
      .select({ botId: botQnAs.botId })
      .from(botQnAs)
      .innerJoin(bots, eq(botQnAs.botId, bots.id))
      .where(and(
        eq(botQnAs.id, id),
        eq(bots.userId, userId)
      ))
      .limit(1);
      
    if (qna.length === 0) {
      return false;
    }
    
    const result = await db
      .delete(botQnAs)
      .where(eq(botQnAs.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Bot conversation operations
  async createBotConversation(conversation: InsertBotConversation): Promise<BotConversation> {
    const [newConversation] = await db
      .insert(botConversations)
      .values(conversation)
      .returning();
    return newConversation;
  }

  async getBotConversations(botId: string, userId: string, limit: number = 50): Promise<BotConversation[]> {
    return await db
      .select()
      .from(botConversations)
      .innerJoin(bots, eq(botConversations.botId, bots.id))
      .where(and(eq(botConversations.botId, botId), eq(bots.userId, userId)))
      .orderBy(desc(botConversations.createdAt))
      .limit(limit)
      .then(results => results.map(r => r.bot_conversations));
  }

  // Analytics operations
  async getBotStats(userId: string): Promise<{
    totalBots: number;
    activeBots: number;
    totalConversations: number;
    avgResponseTime: number;
    successRate: number;
  }> {
    const userBotsQuery = db
      .select()
      .from(bots)
      .where(eq(bots.userId, userId));

    const [totalBotsResult] = await db
      .select({ count: count() })
      .from(bots)
      .where(eq(bots.userId, userId));

    const [activeBotsResult] = await db
      .select({ count: count() })
      .from(bots)
      .where(and(eq(bots.userId, userId), eq(bots.status, "active")));

    const userBotIds = await userBotsQuery.then(bots => bots.map(b => b.id));
    
    if (userBotIds.length === 0) {
      return {
        totalBots: 0,
        activeBots: 0,
        totalConversations: 0,
        avgResponseTime: 0,
        successRate: 0,
      };
    }

    const [conversationsResult] = await db
      .select({ 
        count: count(),
        avgTime: sql<number>`avg(${botConversations.responseTime})`,
        successRate: sql<number>`avg(case when ${botConversations.matched} then 1.0 else 0.0 end) * 100`
      })
      .from(botConversations)
      .where(sql`${botConversations.botId} = ANY(${userBotIds})`);

    return {
      totalBots: totalBotsResult.count,
      activeBots: activeBotsResult.count,
      totalConversations: conversationsResult.count,
      avgResponseTime: Math.round(conversationsResult.avgTime || 0),
      successRate: Math.round(conversationsResult.successRate || 0),
    };
  }

  // Bot interaction
  async findBotAnswer(botId: string, question: string): Promise<string | null> {
    // Simple text matching - in production, you'd use more sophisticated NLP
    const qnas = await db
      .select()
      .from(botQnAs)
      .where(eq(botQnAs.botId, botId));

    const lowerQuestion = question.toLowerCase();
    
    for (const qna of qnas) {
      const lowerStoredQuestion = qna.question.toLowerCase();
      
      // Simple keyword matching
      const questionWords = lowerQuestion.split(' ').filter(word => word.length > 2);
      const storedWords = lowerStoredQuestion.split(' ').filter(word => word.length > 2);
      
      const matchingWords = questionWords.filter(word => 
        storedWords.some(storedWord => 
          storedWord.includes(word) || word.includes(storedWord)
        )
      );
      
      // If more than 50% of words match, consider it a match
      if (matchingWords.length > questionWords.length * 0.5) {
        return qna.answer;
      }
    }
    
    return null;
  }
}

export const storage = new DatabaseStorage();
