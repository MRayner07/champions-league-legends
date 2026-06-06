import { pgTable, serial, integer, text, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { campaignsTable } from "./campaigns";

export const campaignMatchesTable = pgTable("campaign_matches", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => campaignsTable.id),
  phase: text("phase").notNull(),
  round: text("round").notNull(),
  opponent: text("opponent").notNull(),
  opponentOverall: integer("opponent_overall").notNull(),
  opponentAttack: integer("opponent_attack").notNull(),
  opponentMidfield: integer("opponent_midfield").notNull(),
  opponentDefence: integer("opponent_defence").notNull(),
  playerScore: integer("player_score").notNull().default(0),
  opponentScore: integer("opponent_score").notNull().default(0),
  result: text("result").notNull().default("pending"),
  events: jsonb("events").notNull().default([]),
  extraTime: boolean("extra_time").notNull().default(false),
  penalties: boolean("penalties").notNull().default(false),
  played: boolean("played").notNull().default(false),
});

export const insertCampaignMatchSchema = createInsertSchema(campaignMatchesTable).omit({ id: true });
export type InsertCampaignMatch = z.infer<typeof insertCampaignMatchSchema>;
export type CampaignMatch = typeof campaignMatchesTable.$inferSelect;
