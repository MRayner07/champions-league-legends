interface SquadPlayerInput {
  position: string;
  playerId: number;
}

interface PlayerData {
  id: number;
  overall: number;
  club: string;
  season: string;
  nationality: string;
  position: string;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

export function calculateTeamStrength(squad: SquadPlayerInput[], players: PlayerData[]): number {
  const playerMap = new Map(players.map(p => [p.id, p]));

  const getOverall = (pos: string) => {
    const entry = squad.find(s => s.position === pos);
    if (!entry) return 70;
    return playerMap.get(entry.playerId)?.overall ?? 70;
  };

  const attackScore = (getOverall("LW") + getOverall("RW") + getOverall("ST")) / 3;
  const midfieldScore = (getOverall("CDM") + getOverall("CM_1") + getOverall("CM_2")) / 3;
  const defenceScore = (getOverall("GK") + getOverall("LB") + getOverall("CB_1") + getOverall("CB_2") + getOverall("RB")) / 5;

  return attackScore * 0.4 + midfieldScore * 0.3 + defenceScore * 0.3;
}

export function calculateChemistry(squad: SquadPlayerInput[], players: PlayerData[]): number {
  const playerMap = new Map(players.map(p => [p.id, p]));
  const squadPlayers = squad.map(s => playerMap.get(s.playerId)).filter(Boolean) as PlayerData[];

  let bonus = 0;

  // Club-era groupings (same club + season)
  const clubSeasonCount = new Map<string, number>();
  for (const p of squadPlayers) {
    const key = `${p.club}|${p.season}`;
    clubSeasonCount.set(key, (clubSeasonCount.get(key) || 0) + 1);
  }

  for (const [, count] of clubSeasonCount) {
    if (count >= 3) {
      bonus += 10;
    } else if (count >= 2) {
      bonus += 5;
    }
  }

  // Nationality clusters
  const nationalityCount = new Map<string, number>();
  for (const p of squadPlayers) {
    nationalityCount.set(p.nationality, (nationalityCount.get(p.nationality) || 0) + 1);
  }
  for (const [, count] of nationalityCount) {
    if (count >= 3) bonus += 3;
  }

  return Math.min(bonus, 20);
}
