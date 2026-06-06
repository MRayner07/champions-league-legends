import { Router } from "express";
import { db, playersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { ListPlayersQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/players", async (req, res) => {
  try {
    const parseResult = ListPlayersQueryParams.safeParse(req.query);
    if (!parseResult.success) {
      res.status(400).json({ error: "Invalid query params" });
      return;
    }
    const { position, club, season } = parseResult.data;

    const conditions = [];
    if (position) conditions.push(eq(playersTable.position, position));
    if (club) conditions.push(eq(playersTable.club, club));
    if (season) conditions.push(eq(playersTable.season, season));

    const players = conditions.length > 0
      ? await db.select().from(playersTable).where(
          conditions.length === 1 ? conditions[0] : and(...conditions)
        )
      : await db.select().from(playersTable);

    res.json(players);
  } catch (err) {
    req.log.error({ err }, "Failed to list players");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
