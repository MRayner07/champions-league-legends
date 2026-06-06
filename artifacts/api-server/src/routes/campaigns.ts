import { Router } from "express";
import { db, playersTable, campaignsTable, campaignMatchesTable, leaderboardTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  CreateCampaignBody,
  GetCampaignParams,
  GetLeagueTableParams,
  GetCampaignMatchesParams,
  SimulateMatchParams,
  SimulateMatchBody,
  SimulatePenaltyShootoutParams,
  SimulatePenaltyShootoutBody,
  GetCampaignStatsParams,
} from "@workspace/api-zod";
import { calculateTeamStrength, calculateChemistry } from "../lib/chemistry";
import { simulateMatch, simulatePenaltyShootout, getLeagueOpponents, getKnockoutOpponent } from "../lib/matchEngine";

const router = Router();

// Helper to serialize campaign
function serializeCampaign(c: any) {
  return {
    ...c,
    createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
    squad: Array.isArray(c.squad) ? c.squad : JSON.parse(c.squad as string),
  };
}

// Helper to generate league table from matches
async function buildLeagueTable(campaignId: number, campaign: any) {
  const matches = await db
    .select()
    .from(campaignMatchesTable)
    .where(and(eq(campaignMatchesTable.campaignId, campaignId), eq(campaignMatchesTable.phase, "league")));

  // 36-team league. Start with all opponents
  const opponents = getLeagueOpponents();
  const opponentMatches: Record<string, { played: number; won: number; drawn: number; lost: number; gf: number; ga: number }> = {};
  for (const opp of opponents) {
    opponentMatches[opp.name] = { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0 };
  }

  // Player team stats
  let pPlayed = 0, pWon = 0, pDrawn = 0, pLost = 0, pGF = 0, pGA = 0;

  for (const m of matches) {
    if (!m.played) continue;
    pPlayed++;
    pGF += m.playerScore;
    pGA += m.opponentScore;
    if (m.result === "WIN") pWon++;
    else if (m.result === "DRAW") pDrawn++;
    else pLost++;

    // Track opponent record too
    const opp = opponentMatches[m.opponent];
    if (opp) {
      opp.played++;
      opp.gf += m.opponentScore;
      opp.ga += m.playerScore;
      if (m.result === "WIN") opp.lost++;
      else if (m.result === "DRAW") opp.drawn++;
      else opp.won++;
    }
  }

  // Generate simulated records for opponents
  const table: any[] = [
    {
      team: campaign.managerName + "'s Legends",
      played: pPlayed,
      won: pWon,
      drawn: pDrawn,
      lost: pLost,
      goalsFor: pGF,
      goalsAgainst: pGA,
      points: pWon * 3 + pDrawn,
      isPlayer: true,
    }
  ];

  for (const [name, stats] of Object.entries(opponentMatches)) {
    const remainingGames = 8 - stats.played;
    // Generate simulated remaining matches
    let w = stats.won, d = stats.drawn, l = stats.lost, gf = stats.gf, ga = stats.ga;
    for (let i = 0; i < remainingGames; i++) {
      const r = Math.random();
      if (r < 0.45) { w++; gf += Math.floor(Math.random() * 2) + 1; ga += Math.floor(Math.random() * 2); }
      else if (r < 0.65) { d++; const g = Math.floor(Math.random() * 2); gf += g; ga += g; }
      else { l++; ga += Math.floor(Math.random() * 2) + 1; gf += Math.floor(Math.random() * 2); }
    }
    table.push({
      team: name,
      played: 8,
      won: w,
      drawn: d,
      lost: l,
      goalsFor: gf,
      goalsAgainst: ga,
      points: w * 3 + d,
      isPlayer: false,
    });
  }

  return table.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = a.goalsFor - a.goalsAgainst;
    const gdB = b.goalsFor - b.goalsAgainst;
    return gdB - gdA;
  });
}

// POST /campaigns
router.post("/campaigns", async (req, res) => {
  try {
    const parseResult = CreateCampaignBody.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    const { managerName, squad } = parseResult.data;

    if (squad.length !== 11) {
      res.status(400).json({ error: "Squad must have exactly 11 players" });
      return;
    }

    const playerIds = squad.map(s => s.playerId);
    const relevantPlayers = (await db.select().from(playersTable)).filter(p => playerIds.includes(p.id));

    const teamStrength = calculateTeamStrength(squad as any, relevantPlayers as any);
    const chemistry = calculateChemistry(squad as any, relevantPlayers as any);
    const finalScore = teamStrength + chemistry;

    const [campaign] = await db.insert(campaignsTable).values({
      managerName,
      phase: "league",
      status: "active",
      teamStrength,
      chemistry,
      finalScore,
      leaguePosition: null,
      matchesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      squad,
    }).returning();

    res.status(201).json(serializeCampaign(campaign));
  } catch (err) {
    req.log.error({ err }, "Failed to create campaign");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /campaigns/:id
router.get("/campaigns/:id", async (req, res) => {
  try {
    const parseResult = GetCampaignParams.safeParse({ id: parseInt(req.params.id) });
    if (!parseResult.success) {
      res.status(400).json({ error: "Invalid campaign ID" });
      return;
    }
    const { id } = parseResult.data;

    const [campaign] = await db.select().from(campaignsTable).where(eq(campaignsTable.id, id));
    if (!campaign) {
      res.status(404).json({ error: "Campaign not found" });
      return;
    }

    res.json(serializeCampaign(campaign));
  } catch (err) {
    req.log.error({ err }, "Failed to get campaign");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /campaigns/:id/league-table
router.get("/campaigns/:id/league-table", async (req, res) => {
  try {
    const parseResult = GetLeagueTableParams.safeParse({ id: parseInt(req.params.id) });
    if (!parseResult.success) {
      res.status(400).json({ error: "Invalid campaign ID" });
      return;
    }
    const { id } = parseResult.data;

    const [campaign] = await db.select().from(campaignsTable).where(eq(campaignsTable.id, id));
    if (!campaign) {
      res.status(404).json({ error: "Campaign not found" });
      return;
    }

    const table = await buildLeagueTable(id, campaign);
    res.json(table);
  } catch (err) {
    req.log.error({ err }, "Failed to get league table");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /campaigns/:id/matches
router.get("/campaigns/:id/matches", async (req, res) => {
  try {
    const parseResult = GetCampaignMatchesParams.safeParse({ id: parseInt(req.params.id) });
    if (!parseResult.success) {
      res.status(400).json({ error: "Invalid campaign ID" });
      return;
    }
    const { id } = parseResult.data;

    const matches = await db.select().from(campaignMatchesTable).where(eq(campaignMatchesTable.campaignId, id));
    res.json(matches.map(m => ({ ...m, events: Array.isArray(m.events) ? m.events : [] })));
  } catch (err) {
    req.log.error({ err }, "Failed to get campaign matches");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /campaigns/:id/simulate-match
router.post("/campaigns/:id/simulate-match", async (req, res) => {
  try {
    const paramsResult = SimulateMatchParams.safeParse({ id: parseInt(req.params.id) });
    const bodyResult = SimulateMatchBody.safeParse(req.body);

    if (!paramsResult.success || !bodyResult.success) {
      res.status(400).json({ error: "Invalid request" });
      return;
    }

    const { id } = paramsResult.data;
    const { round, opponentName } = bodyResult.data;

    const [campaign] = await db.select().from(campaignsTable).where(eq(campaignsTable.id, id));
    if (!campaign) {
      res.status(404).json({ error: "Campaign not found" });
      return;
    }
    if (campaign.status !== "active") {
      res.status(400).json({ error: "Campaign is not active" });
      return;
    }

    const isLeague = campaign.phase === "league";
    const isKnockout = !isLeague;

    let opponent: { name: string; overall: number; attack: number; midfield: number; defence: number };
    if (isLeague) {
      const opponents = getLeagueOpponents();
      const played = await db.select().from(campaignMatchesTable)
        .where(and(eq(campaignMatchesTable.campaignId, id), eq(campaignMatchesTable.phase, "league"), eq(campaignMatchesTable.played, true)));
      const usedOpponents = new Set(played.map(m => m.opponent));
      const available = opponents.filter(o => !usedOpponents.has(o.name));
      opponent = available[Math.floor(Math.random() * available.length)] || opponents[0];
    } else {
      opponent = opponentName
        ? { name: opponentName, overall: 83, attack: 82, midfield: 83, defence: 82 }
        : getKnockoutOpponent(round);
    }

    const result = simulateMatch({
      playerTeamScore: campaign.finalScore,
      opponentOverall: opponent.overall,
      opponentAttack: opponent.attack,
      opponentMidfield: opponent.midfield,
      opponentDefence: opponent.defence,
      isKnockout,
    });

    const [match] = await db.insert(campaignMatchesTable).values({
      campaignId: id,
      phase: campaign.phase,
      round,
      opponent: opponent.name,
      opponentOverall: opponent.overall,
      opponentAttack: opponent.attack,
      opponentMidfield: opponent.midfield,
      opponentDefence: opponent.defence,
      playerScore: result.playerScore,
      opponentScore: result.opponentScore,
      result: result.result,
      events: result.events,
      extraTime: result.extraTime,
      penalties: result.penalties,
      played: true,
    }).returning();

    // Update campaign stats
    const newMatchesPlayed = campaign.matchesPlayed + 1;
    const newWins = campaign.wins + (result.result === "WIN" ? 1 : 0);
    const newDraws = campaign.draws + (result.result === "DRAW" && !result.penalties ? 1 : 0);
    const newLosses = campaign.losses + (result.result === "LOSS" ? 1 : 0);
    const newGF = campaign.goalsFor + result.playerScore;
    const newGA = campaign.goalsAgainst + result.opponentScore;

    // Determine next phase
    let newPhase = campaign.phase;
    let newStatus = "active";

    if (isLeague && newMatchesPlayed >= 8) {
      // League phase complete — determine league position
      const table = await buildLeagueTable(id, {
        ...campaign,
        matchesPlayed: newMatchesPlayed,
        wins: newWins,
        draws: newDraws,
        losses: newLosses,
        goalsFor: newGF,
        goalsAgainst: newGA,
      });
      const playerRow = table.find(r => r.isPlayer);
      const position = playerRow ? table.indexOf(playerRow) + 1 : 25;

      if (position <= 8) {
        newPhase = "R16";
      } else if (position <= 24) {
        newPhase = "playoff";
      } else {
        newPhase = "eliminated";
        newStatus = "eliminated";
      }

      const [updatedCampaign] = await db.update(campaignsTable).set({
        matchesPlayed: newMatchesPlayed,
        wins: newWins,
        draws: newDraws,
        losses: newLosses,
        goalsFor: newGF,
        goalsAgainst: newGA,
        phase: newPhase,
        status: newStatus,
        leaguePosition: position,
      }).where(eq(campaignsTable.id, id)).returning();

      const leagueTable = await buildLeagueTable(id, updatedCampaign);
      return res.json({
        match: { ...match, events: Array.isArray(match.events) ? match.events : [] },
        campaign: serializeCampaign(updatedCampaign),
        leagueTable,
      });
    }

    // Knockout phase logic
    if (isKnockout) {
      if (result.result === "LOSS") {
        newPhase = "eliminated";
        newStatus = "eliminated";
      } else if (!result.penalties && result.result === "WIN") {
        // Advance to next round
        const phaseOrder = ["playoff", "R16", "QF", "SF", "Final", "winner"];
        const nextPhaseIdx = phaseOrder.indexOf(campaign.phase) + 1;
        newPhase = nextPhaseIdx < phaseOrder.length ? phaseOrder[nextPhaseIdx] : "winner";
        if (newPhase === "winner") {
          newStatus = "completed";
          // Add to leaderboard
          const unbeaten = newLosses === 0 ? 1 : 0;
          await db.insert(leaderboardTable).values({
            managerName: campaign.managerName,
            titles: 1,
            goalsFor: newGF,
            goalsAgainst: newGA,
            goalDifference: newGF - newGA,
            unbeatenTitles: unbeaten,
          });
        }
      }
      // If penalties needed, status stays but phase is same until penalty endpoint called
    }

    const [updatedCampaign] = await db.update(campaignsTable).set({
      matchesPlayed: newMatchesPlayed,
      wins: newWins,
      draws: newDraws,
      losses: newLosses,
      goalsFor: newGF,
      goalsAgainst: newGA,
      phase: newPhase,
      status: newStatus,
    }).where(eq(campaignsTable.id, id)).returning();

    const leagueTable = await buildLeagueTable(id, updatedCampaign);

    return res.json({
      match: { ...match, events: Array.isArray(match.events) ? match.events : [] },
      campaign: serializeCampaign(updatedCampaign),
      leagueTable,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to simulate match");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /campaigns/:id/penalty-shootout
router.post("/campaigns/:id/penalty-shootout", async (req, res) => {
  try {
    const paramsResult = SimulatePenaltyShootoutParams.safeParse({ id: parseInt(req.params.id) });
    const bodyResult = SimulatePenaltyShootoutBody.safeParse(req.body);

    if (!paramsResult.success || !bodyResult.success) {
      res.status(400).json({ error: "Invalid request" });
      return;
    }

    const { id } = paramsResult.data;
    const { matchId, penaltyTakerIds } = bodyResult.data;

    const [campaign] = await db.select().from(campaignsTable).where(eq(campaignsTable.id, id));
    if (!campaign) {
      res.status(404).json({ error: "Campaign not found" });
      return;
    }

    const takerPlayers = (await db.select().from(playersTable)).filter(p => penaltyTakerIds.includes(p.id));
    const takerStats = penaltyTakerIds.map(pid => {
      const p = takerPlayers.find(pl => pl.id === pid);
      return p ? { shooting: p.shooting, leadership: p.leadership, clutch: p.clutch } : { shooting: 75, leadership: 75, clutch: 75 };
    });

    const shootout = simulatePenaltyShootout(takerStats);

    let newPhase = campaign.phase;
    let newStatus = "active";

    if (shootout.playerWins) {
      const phaseOrder = ["playoff", "R16", "QF", "SF", "Final", "winner"];
      const nextPhaseIdx = phaseOrder.indexOf(campaign.phase) + 1;
      newPhase = nextPhaseIdx < phaseOrder.length ? phaseOrder[nextPhaseIdx] : "winner";
      if (newPhase === "winner") {
        newStatus = "completed";
        const unbeaten = campaign.losses === 0 ? 1 : 0;
        await db.insert(leaderboardTable).values({
          managerName: campaign.managerName,
          titles: 1,
          goalsFor: campaign.goalsFor,
          goalsAgainst: campaign.goalsAgainst,
          goalDifference: campaign.goalsFor - campaign.goalsAgainst,
          unbeatenTitles: unbeaten,
        });
      }
    } else {
      newPhase = "eliminated";
      newStatus = "eliminated";
    }

    // Update the match record
    await db.update(campaignMatchesTable).set({
      penalties: true,
      result: shootout.playerWins ? "WIN" : "LOSS",
    }).where(eq(campaignMatchesTable.id, matchId));

    const [updatedCampaign] = await db.update(campaignsTable).set({
      phase: newPhase,
      status: newStatus,
    }).where(eq(campaignsTable.id, id)).returning();

    res.json({
      playerWins: shootout.playerWins,
      playerPenalties: shootout.playerGoals,
      opponentPenalties: shootout.opponentGoals,
      events: shootout.events,
      campaign: serializeCampaign(updatedCampaign),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to simulate penalty shootout");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /campaigns/:id/stats
router.get("/campaigns/:id/stats", async (req, res) => {
  try {
    const parseResult = GetCampaignStatsParams.safeParse({ id: parseInt(req.params.id) });
    if (!parseResult.success) {
      res.status(400).json({ error: "Invalid campaign ID" });
      return;
    }
    const { id } = parseResult.data;

    const [campaign] = await db.select().from(campaignsTable).where(eq(campaignsTable.id, id));
    if (!campaign) {
      res.status(404).json({ error: "Campaign not found" });
      return;
    }

    const matches = await db.select().from(campaignMatchesTable)
      .where(and(eq(campaignMatchesTable.campaignId, id), eq(campaignMatchesTable.played, true)));

    const cleanSheets = matches.filter(m => m.opponentScore === 0).length;
    const unbeaten = campaign.losses === 0;

    res.json({
      gamesPlayed: campaign.matchesPlayed,
      wins: campaign.wins,
      draws: campaign.draws,
      losses: campaign.losses,
      goalsFor: campaign.goalsFor,
      goalsAgainst: campaign.goalsAgainst,
      goalDifference: campaign.goalsFor - campaign.goalsAgainst,
      cleanSheets,
      unbeaten,
      leaguePosition: campaign.leaguePosition,
      phase: campaign.phase,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get campaign stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
