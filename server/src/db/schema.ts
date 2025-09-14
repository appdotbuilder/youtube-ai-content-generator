import { serial, text, pgTable, timestamp } from 'drizzle-orm/pg-core';

export const contentGenerationsTable = pgTable('content_generations', {
  id: serial('id').primaryKey(),
  youtube_url: text('youtube_url').notNull(),
  video_title: text('video_title'), // Nullable - might not always be extractable
  video_description: text('video_description'), // Nullable - might not always be extractable
  social_media_post: text('social_media_post').notNull(),
  email_subject: text('email_subject').notNull(),
  email_body: text('email_body').notNull(),
  email_cta: text('email_cta').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// TypeScript types for the table schema
export type ContentGeneration = typeof contentGenerationsTable.$inferSelect; // For SELECT operations
export type NewContentGeneration = typeof contentGenerationsTable.$inferInsert; // For INSERT operations

// Important: Export all tables for proper query building
export const tables = { 
  contentGenerations: contentGenerationsTable 
};