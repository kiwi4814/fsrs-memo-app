// src/db/schema.ts
import { relations } from 'drizzle-orm';
import {
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  primaryKey,
} from 'drizzle-orm/pg-core';

// 以后集成 Better Auth 会用到
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name'),
  email: text('email').notNull().unique(),
  // ... 其他用户信息
});

// 卡片集
export const decks = pgTable('decks', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    //.notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 卡片
export const cards = pgTable('cards', {
  id: serial('id').primaryKey(),
  deckId: integer('deck_id')
    .notNull()
    .references(() => decks.id, { onDelete: 'cascade' }),
  question: text('question').notNull(), // 谜面
  answer: text('answer').notNull(), // 谜底
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// FSRS 状态表 (关键！)
export const cardStates = pgTable('card_states', {
  cardId: integer('card_id')
    .primaryKey()
    .references(() => cards.id, { onDelete: 'cascade' }),
  // FSRS 核心参数
  due: timestamp('due').notNull(), // 下次复习日期
  stability: real('stability').notNull(), // 稳定性 (记忆强度)
  difficulty: real('difficulty').notNull(), // 难度
  elapsedDays: integer('elapsed_days').notNull(), // 距离上次复习过去的天数
  scheduledDays: integer('scheduled_days').notNull(), // 计划的复习间隔
  reps: integer('reps').notNull(), // 复习次数
  lapses: integer('lapses').notNull(), // 遗忘次数
  state: integer('state').notNull(), // 卡片状态 (0: new, 1: learning, 2: review, 3: relearning)
  lastReview: timestamp('last_review'), // 上次复习日期
});

// 定义表之间的关系
export const decksRelations = relations(decks, ({ one, many }) => ({
  user: one(users, { fields: [decks.userId], references: [users.id] }),
  cards: many(cards),
}));

export const cardsRelations = relations(cards, ({ one }) => ({
  deck: one(decks, { fields: [cards.deckId], references: [decks.id] }),
  state: one(cardStates, { fields: [cards.id], references: [cardStates.cardId] }),
}));