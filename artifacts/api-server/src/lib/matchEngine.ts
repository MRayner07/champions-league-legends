interface MatchParams {
  playerTeamScore: number;
  opponentOverall: number;
  opponentAttack: number;
  opponentMidfield: number;
  opponentDefence: number;
  isKnockout: boolean;
}

interface MatchOutcome {
  playerScore: number;
  opponentScore: number;
  result: "WIN" | "DRAW" | "LOSS";
  events: string[];
  extraTime: boolean;
  penalties: boolean;
}

const LEAGUE_OPPONENTS = [
  { name: "Arsenal", overall: 78, attack: 80, midfield: 77, defence: 78 },
  { name: "Inter Milan", overall: 80, attack: 79, midfield: 81, defence: 80 },
  { name: "Paris Saint-Germain", overall: 82, attack: 85, midfield: 80, defence: 78 },
  { name: "Bayern Munich", overall: 84, attack: 83, midfield: 85, defence: 83 },
  { name: "Borussia Dortmund", overall: 78, attack: 80, midfield: 77, defence: 76 },
  { name: "Napoli", overall: 79, attack: 81, midfield: 79, defence: 77 },
  { name: "Benfica", overall: 74, attack: 75, midfield: 73, defence: 74 },
  { name: "Atletico Madrid", overall: 80, attack: 76, midfield: 80, defence: 84 },
  { name: "Manchester City", overall: 85, attack: 84, midfield: 86, defence: 84 },
  { name: "Real Madrid", overall: 86, attack: 85, midfield: 84, defence: 85 },
  { name: "Barcelona", overall: 83, attack: 84, midfield: 83, defence: 80 },
  { name: "Juventus", overall: 78, attack: 76, midfield: 78, defence: 81 },
  { name: "Chelsea", overall: 79, attack: 78, midfield: 79, defence: 80 },
  { name: "Liverpool", overall: 83, attack: 84, midfield: 82, defence: 82 },
  { name: "AC Milan", overall: 78, attack: 77, midfield: 78, defence: 79 },
  { name: "Porto", overall: 74, attack: 73, midfield: 74, defence: 75 },
  { name: "Sevilla", overall: 74, attack: 73, midfield: 74, defence: 75 },
  { name: "Ajax", overall: 76, attack: 77, midfield: 76, defence: 74 },
  { name: "RB Leipzig", overall: 77, attack: 76, midfield: 78, defence: 76 },
  { name: "Bayer Leverkusen", overall: 78, attack: 79, midfield: 78, defence: 77 },
  { name: "Tottenham Hotspur", overall: 77, attack: 78, midfield: 76, defence: 76 },
  { name: "Sporting CP", overall: 73, attack: 73, midfield: 73, defence: 73 },
  { name: "Club Brugge", overall: 70, attack: 69, midfield: 70, defence: 71 },
  { name: "Celtic", overall: 68, attack: 67, midfield: 68, defence: 69 },
  { name: "Galatasaray", overall: 71, attack: 72, midfield: 70, defence: 70 },
  { name: "Shakhtar Donetsk", overall: 71, attack: 71, midfield: 72, defence: 70 },
  { name: "Feyenoord", overall: 72, attack: 73, midfield: 71, defence: 71 },
  { name: "Young Boys", overall: 65, attack: 63, midfield: 64, defence: 67 },
  { name: "Red Star Belgrade", overall: 68, attack: 67, midfield: 67, defence: 70 },
  { name: "Copenhagen", overall: 67, attack: 65, midfield: 67, defence: 69 },
  { name: "Aston Villa", overall: 76, attack: 76, midfield: 75, defence: 76 },
  { name: "Girona", overall: 72, attack: 73, midfield: 72, defence: 71 },
  { name: "Stuttgart", overall: 71, attack: 71, midfield: 72, defence: 70 },
  { name: "Slavia Prague", overall: 66, attack: 65, midfield: 66, defence: 67 },
  { name: "PSV Eindhoven", overall: 74, attack: 75, midfield: 73, defence: 73 },
];

const KNOCKOUT_OPPONENTS: Record<string, { name: string; overall: number; attack: number; midfield: number; defence: number }[]> = {
  "playoff": [
    { name: "Bayer Leverkusen", overall: 79, attack: 80, midfield: 79, defence: 78 },
    { name: "Feyenoord", overall: 74, attack: 75, midfield: 73, defence: 73 },
    { name: "Sporting CP", overall: 74, attack: 74, midfield: 74, defence: 74 },
    { name: "PSV Eindhoven", overall: 75, attack: 76, midfield: 74, defence: 74 },
    { name: "Monaco", overall: 76, attack: 77, midfield: 75, defence: 75 },
    { name: "Club Brugge", overall: 71, attack: 70, midfield: 71, defence: 72 },
  ],
  "R16": [
    { name: "Real Madrid", overall: 87, attack: 86, midfield: 85, defence: 86 },
    { name: "Manchester City", overall: 86, attack: 85, midfield: 87, defence: 85 },
    { name: "Bayern Munich", overall: 85, attack: 84, midfield: 86, defence: 84 },
    { name: "Liverpool", overall: 84, attack: 85, midfield: 83, defence: 83 },
    { name: "Barcelona", overall: 84, attack: 85, midfield: 84, defence: 81 },
    { name: "Inter Milan", overall: 82, attack: 81, midfield: 83, defence: 82 },
    { name: "Arsenal", overall: 80, attack: 81, midfield: 79, defence: 80 },
    { name: "Atletico Madrid", overall: 81, attack: 77, midfield: 82, defence: 85 },
  ],
  "QF": [
    { name: "Real Madrid", overall: 88, attack: 87, midfield: 86, defence: 87 },
    { name: "Manchester City", overall: 87, attack: 86, midfield: 88, defence: 86 },
    { name: "Bayern Munich", overall: 86, attack: 85, midfield: 87, defence: 85 },
    { name: "Liverpool", overall: 85, attack: 86, midfield: 84, defence: 84 },
    { name: "PSG", overall: 85, attack: 87, midfield: 84, defence: 82 },
    { name: "Barcelona", overall: 84, attack: 85, midfield: 85, defence: 81 },
  ],
  "SF": [
    { name: "Real Madrid", overall: 89, attack: 88, midfield: 87, defence: 88 },
    { name: "Manchester City", overall: 88, attack: 87, midfield: 89, defence: 87 },
    { name: "Bayern Munich", overall: 87, attack: 86, midfield: 88, defence: 86 },
    { name: "PSG", overall: 86, attack: 88, midfield: 85, defence: 84 },
  ],
  "Final": [
    { name: "Real Madrid", overall: 90, attack: 89, midfield: 88, defence: 89 },
    { name: "Manchester City", overall: 89, attack: 88, midfield: 90, defence: 88 },
    { name: "Bayern Munich", overall: 88, attack: 87, midfield: 89, defence: 87 },
    { name: "Liverpool", overall: 87, attack: 88, midfield: 86, defence: 86 },
  ],
};

function weightedRandom(weights: number[]): number {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

function getWinDrawLossWeights(diff: number): [number, number, number] {
  const absDiff = Math.abs(diff);
  if (absDiff > 15) return diff > 0 ? [75, 15, 10] : [10, 15, 75];
  if (absDiff > 10) return diff > 0 ? [70, 20, 10] : [10, 20, 70];
  if (absDiff > 5) return diff > 0 ? [55, 25, 20] : [20, 25, 55];
  return [40, 30, 30];
}

function generateScore(result: 0 | 1 | 2, playerStrength: number, opponentStrength: number): [number, number] {
  const playerGoalBase = Math.max(0, Math.round((playerStrength - 70) / 8));
  const opponentGoalBase = Math.max(0, Math.round((opponentStrength - 70) / 8));

  const playerGoals = Math.max(0, playerGoalBase + Math.floor(Math.random() * 3));
  const opponentGoals = Math.max(0, opponentGoalBase + Math.floor(Math.random() * 3));

  if (result === 0) {
    // Win
    const pGoals = Math.max(1, playerGoals);
    const oGoals = Math.max(0, Math.min(pGoals - 1, opponentGoals));
    return [pGoals, oGoals];
  } else if (result === 2) {
    // Loss
    const oGoals = Math.max(1, opponentGoals);
    const pGoals = Math.max(0, Math.min(oGoals - 1, playerGoals));
    return [pGoals, oGoals];
  } else {
    // Draw
    const goals = Math.min(playerGoals, opponentGoals);
    return [goals, goals];
  }
}

const SCORER_NAMES = [
  "Ronaldo", "Messi", "Henry", "Rooney", "Benzema", "Lewandowski", "Van Nistelrooy",
  "Shevchenko", "Ibrahimovic", "Totti", "Drogba", "Torres", "Villa", "Crespo",
  "Robben", "Ribery", "Xavi", "Iniesta", "Zidane", "Figo", "Nedved",
  "Butt", "Keane", "Scholes", "Vieira", "Gerrard", "Lampard", "Pirlo",
  "Nesta", "Maldini", "Carlos", "Ramos", "Ferdinand", "Terry", "Puyol",
  "Barthez", "Buffon", "Casillas", "Neuer", "Van der Sar", "Dudek",
  "Nedved", "Seedorf", "Kaka", "Ronaldinho", "Deco", "Quaresma",
  "Robinho", "Tevez", "Nani", "Park", "Evra", "Vidic", "Brown",
  "Carragher", "Hyppia", "Finnan", "Traore", "Riise", "Cisse", "Baros",
  "Alves", "Busquets", "Pique", "Abidal", "Adriano",
  "Mueller", "Klose", "Gomez", "Alaba", "Lahm",
  "Bale", "Marcelo", "Modric", "Kroos", "Carvajal", "Varane",
  "Salah", "Firmino", "Mane", "Robertson", "Van Dijk", "Henderson", "Wijnaldum",
  "Gnabry", "Coman", "Kimmich", "Davies", "Goretzka", "Pavard",
];

function generateEvents(playerScore: number, opponentScore: number, playerStrength: number): string[] {
  const events: string[] = [];
  const totalGoals = playerScore + opponentScore;
  const usedMinutes = new Set<number>();

  const getMinute = (): number => {
    let m: number;
    do {
      m = Math.floor(Math.random() * 90) + 1;
    } while (usedMinutes.has(m));
    usedMinutes.add(m);
    return m;
  };

  const randomName = () => SCORER_NAMES[Math.floor(Math.random() * SCORER_NAMES.length)];

  for (let i = 0; i < playerScore; i++) {
    const minute = getMinute();
    const type = Math.random();
    if (type < 0.6) {
      events.push(`${minute}' ${randomName()} scores`);
    } else if (type < 0.8) {
      events.push(`${minute}' ${randomName()} scores — assisted by ${randomName()}`);
    } else if (type < 0.92) {
      events.push(`${minute}' ${randomName()} header goal`);
    } else {
      events.push(`${minute}' ${randomName()} penalty goal`);
    }
  }

  for (let i = 0; i < opponentScore; i++) {
    const minute = getMinute();
    const type = Math.random();
    if (type < 0.7) {
      events.push(`${minute}' Opponent scores`);
    } else {
      events.push(`${minute}' Opponent penalty conceded`);
    }
  }

  const extraEventCount = Math.min(4, Math.max(0, 6 - totalGoals));
  const extraEventTypes = [
    () => `${getMinute()}' ${randomName()} with a crucial save`,
    () => `${getMinute()}' Yellow card — ${randomName()}`,
    () => `${getMinute()}' Near miss by ${randomName()}`,
    () => `${getMinute()}' Substitution — ${randomName()} on`,
    () => `${getMinute()}' VAR check — no penalty`,
    () => `${getMinute()}' Brilliant tackle by ${randomName()}`,
  ];

  for (let i = 0; i < extraEventCount; i++) {
    const fn = extraEventTypes[Math.floor(Math.random() * extraEventTypes.length)];
    try { events.push(fn()); } catch { /* skip if minute conflict */ }
  }

  return events.sort((a, b) => {
    const aMin = parseInt(a.split("'")[0]);
    const bMin = parseInt(b.split("'")[0]);
    return aMin - bMin;
  });
}

export function simulateMatch(params: MatchParams): MatchOutcome {
  const { playerTeamScore, opponentOverall, opponentAttack, opponentMidfield, opponentDefence, isKnockout } = params;
  const opponentScore = (opponentAttack * 0.4 + opponentMidfield * 0.3 + opponentDefence * 0.3);
  const diff = playerTeamScore - opponentScore;

  const weights = getWinDrawLossWeights(diff);
  const resultIndex = weightedRandom(weights) as 0 | 1 | 2;

  let [pScore, oScore] = generateScore(resultIndex, playerTeamScore, opponentScore);
  let extraTime = false;
  let penalties = false;
  let finalResult: "WIN" | "DRAW" | "LOSS";

  if (isKnockout && pScore === oScore) {
    extraTime = true;
    const etWeights = getWinDrawLossWeights(diff * 0.8);
    const etResult = weightedRandom(etWeights) as 0 | 1 | 2;
    if (etResult !== 1) {
      const [etP, etO] = generateScore(etResult, playerTeamScore, opponentScore);
      const etGoals = Math.min(etP, etO, 1);
      if (etResult === 0) {
        pScore += etGoals + 1;
        oScore += etGoals;
      } else {
        pScore += etGoals;
        oScore += etGoals + 1;
      }
    } else {
      penalties = true;
    }
  }

  if (penalties) {
    finalResult = "DRAW";
  } else if (pScore > oScore) {
    finalResult = "WIN";
  } else if (pScore < oScore) {
    finalResult = "LOSS";
  } else {
    finalResult = "DRAW";
  }

  return {
    playerScore: pScore,
    opponentScore: oScore,
    result: finalResult,
    events: generateEvents(pScore, oScore, playerTeamScore),
    extraTime,
    penalties,
  };
}

export function simulatePenaltyShootout(
  takerStats: { shooting: number; leadership: number; clutch: number }[]
): { playerWins: boolean; playerGoals: number; opponentGoals: number; events: string[] } {
  const events: string[] = [];
  let playerGoals = 0;
  let opponentGoals = 0;

  for (let i = 0; i < 5; i++) {
    const taker = takerStats[i] || { shooting: 75, leadership: 75, clutch: 75 };
    const successChance = (taker.shooting * 0.4 + taker.leadership * 0.2 + taker.clutch * 0.4) / 100;
    const scored = Math.random() < successChance;
    const takerName = SCORER_NAMES[Math.floor(Math.random() * SCORER_NAMES.length)];
    if (scored) {
      playerGoals++;
      events.push(`Penalty ${i + 1}: ${takerName} scores — ${playerGoals}-${opponentGoals}`);
    } else {
      events.push(`Penalty ${i + 1}: ${takerName} misses — ${playerGoals}-${opponentGoals}`);
    }

    const oppChance = 0.75;
    const oppScored = Math.random() < oppChance;
    if (oppScored) {
      opponentGoals++;
      events.push(`Penalty ${i + 1}: Opponent scores — ${playerGoals}-${opponentGoals}`);
    } else {
      events.push(`Penalty ${i + 1}: Opponent misses — ${playerGoals}-${opponentGoals}`);
    }
  }

  if (playerGoals === opponentGoals) {
    let pg = playerGoals;
    let og = opponentGoals;
    let round = 6;
    while (pg === og) {
      const taker = takerStats[0] || { shooting: 75, leadership: 75, clutch: 75 };
      const sc = (taker.shooting * 0.4 + taker.leadership * 0.2 + taker.clutch * 0.4) / 100;
      const scored = Math.random() < sc;
      if (scored) pg++;
      else events.push(`Sudden death ${round}: Player misses`);

      const oppScored = Math.random() < 0.75;
      if (oppScored) og++;
      else events.push(`Sudden death ${round}: Opponent misses`);
      round++;
      if (round > 20) break;
    }
    return { playerWins: pg > og, playerGoals: pg, opponentGoals: og, events };
  }

  return { playerWins: playerGoals > opponentGoals, playerGoals, opponentGoals, events };
}

export function getLeagueOpponents(): typeof LEAGUE_OPPONENTS {
  const shuffled = [...LEAGUE_OPPONENTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 35);
}

export function getKnockoutOpponent(round: string): { name: string; overall: number; attack: number; midfield: number; defence: number } {
  const pool = KNOCKOUT_OPPONENTS[round] || KNOCKOUT_OPPONENTS["R16"];
  return pool[Math.floor(Math.random() * pool.length)];
}
