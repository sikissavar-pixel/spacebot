import { sql, relations } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bots table
export const bots = pgTable("bots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  description: text("description"),
  status: varchar("status").notNull().default("active"), // active, inactive, training
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Questions and answers for bot training
export const botQnAs = pgTable("bot_qnas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bot conversations for analytics
export const botConversations = pgTable("bot_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull().references(() => bots.id, { onDelete: "cascade" }),
  userMessage: text("user_message").notNull(),
  botResponse: text("bot_response").notNull(),
  responseTime: integer("response_time"), // in milliseconds
  matched: boolean("matched").default(false), // whether bot found a matching answer
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  bots: many(bots),
}));

export const botsRelations = relations(bots, ({ one, many }) => ({
  user: one(users, {
    fields: [bots.userId],
    references: [users.id],
  }),
  qnas: many(botQnAs),
  conversations: many(botConversations),
}));

export const botQnAsRelations = relations(botQnAs, ({ one }) => ({
  bot: one(bots, {
    fields: [botQnAs.botId],
    references: [bots.id],
  }),
}));

export const botConversationsRelations = relations(botConversations, ({ one }) => ({
  bot: one(bots, {
    fields: [botConversations.botId],
    references: [bots.id],
  }),
}));

// Schemas for validation
export const insertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertBotSchema = createInsertSchema(bots).pick({
  name: true,
  description: true,
  status: true,
});

export const insertBotQnASchema = createInsertSchema(botQnAs).pick({
  botId: true,
  question: true,
  answer: true,
});

export const insertBotConversationSchema = createInsertSchema(botConversations).pick({
  botId: true,
  userMessage: true,
  botResponse: true,
  responseTime: true,
  matched: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;
export type Bot = typeof bots.$inferSelect;
export type InsertBotQnA = z.infer<typeof insertBotQnASchema>;
export type BotQnA = typeof botQnAs.$inferSelect;
export type InsertBotConversation = z.infer<typeof insertBotConversationSchema>;
export type BotConversation = typeof botConversations.$inferSelect;
