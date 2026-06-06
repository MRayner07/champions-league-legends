import { Router } from "express";
import { db, leaderboardTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

router.get("/leaderboard", async (req, res) => {
  try {
    const entries = await db
      .select()
      .from(leaderboardTable)
      .orderBy(desc(leaderboardTable.unbeatenTitles), desc(leaderboardTable.titles), desc(leaderboardTable.goalDifference))
      .limit(50);

    res.json(entries.map(e => ({
      ...e,
      completedAt: e.completedAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get leaderboard");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
