import { pgTable, serial, text, integer, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const playersTable = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  position: varchar("position", { length: 10 }).notNull(),
  club: text("club").notNull(),
  season: varchar("season", { length: 20 }).notNull(),
  overall: integer("overall").notNull(),
  pace: integer("pace").notNull(),
  shooting: integer("shooting").notNull(),
  passing: integer("passing").notNull(),
  dribbling: integer("dribbling").notNull(),
  defending: integer("defending").notNull(),
  physical: integer("physical").notNull(),
  leadership: integer("leadership").notNull(),
  clutch: integer("clutch").notNull(),
  nationality: text("nationality").notNull(),
});

export const insertPlayerSchema = createInsertSchema(playersTable).omit({ id: true });
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof playersTable.$inferSelect;
