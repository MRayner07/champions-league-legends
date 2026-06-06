import { useState, useMemo, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useListPlayers, useCreateCampaign } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search, Target, Zap, RefreshCw } from "lucide-react";
import type { Player } from "@workspace/api-client-react";

type Position = "GK" | "LB" | "CB1" | "CB2" | "RB" | "CDM" | "CM1" | "CM2" | "LW" | "ST" | "RW";

interface Team {
  key: string;
  club: string;
  season: string;
  label: string;
  year: string;
  bgClass: string;
  borderColor: string;
  textColor: string;
}

const TEAMS: Team[] = [
  { key: "man-utd-99",      club: "Manchester United", season: "1998-99", label: "Man Utd",    year: "1998-99", bgClass: "from-red-700 via-red-800 to-red-900",     borderColor: "#FBB900", textColor: "#FBB900" },
  { key: "ac-milan-03",     club: "AC Milan",          season: "2002-03", label: "AC Milan",   year: "2002-03", bgClass: "from-zinc-800 via-zinc-900 to-black",       borderColor: "#AC0000", textColor: "#FF4444" },
  { key: "liverpool-05",    club: "Liverpool",         season: "2004-05", label: "Liverpool",  year: "2004-05", bgClass: "from-rose-700 via-red-800 to-red-950",      borderColor: "#F6EB61", textColor: "#F6EB61" },
  { key: "barcelona-09",    club: "Barcelona",         season: "2008-09", label: "Barcelona",  year: "2008-09", bgClass: "from-blue-700 via-blue-800 to-blue-950",    borderColor: "#A50044", textColor: "#A8D8FF" },
  { key: "barcelona-11",    club: "Barcelona",         season: "2010-11", label: "Barcelona",  year: "2010-11", bgClass: "from-purple-800 via-blue-900 to-blue-950",  borderColor: "#004D98", textColor: "#A8D8FF" },
  { key: "bayern-13",       club: "Bayern Munich",     season: "2012-13", label: "Bayern",     year: "2012-13", bgClass: "from-red-600 via-red-700 to-red-900",       borderColor: "#0066B2", textColor: "#FFFFFF" },
  { key: "real-madrid-14",  club: "Real Madrid",       season: "2013-14", label: "Real Madrid",year: "2013-14", bgClass: "from-amber-500 via-yellow-600 to-amber-700",borderColor: "#00529F", textColor: "#003366" },
  { key: "real-madrid-17",  club: "Real Madrid",       season: "2016-17", label: "Real Madrid",year: "2016-17", bgClass: "from-slate-700 via-slate-800 to-slate-900", borderColor: "#FEBE10", textColor: "#FEBE10" },
  { key: "liverpool-19",    club: "Liverpool",         season: "2018-19", label: "Liverpool",  year: "2018-19", bgClass: "from-red-600 via-red-700 to-rose-900",      borderColor: "#F6EB61", textColor: "#F6EB61" },
  { key: "bayern-20",       club: "Bayern Munich",     season: "2019-20", label: "Bayern",     year: "2019-20", bgClass: "from-red-700 via-red-800 to-red-950",       borderColor: "#0066B2", textColor: "#FFFFFF" },
];

const POSITIONS = [
  { id: "GK",  x: "50%", y: "91%", role: "GK" },
  { id: "LB",  x: "15%", y: "76%", role: "LB" },
  { id: "CB1", x: "35%", y: "80%", role: "CB" },
  { id: "CB2", x: "65%", y: "80%", role: "CB" },
  { id: "RB",  x: "85%", y: "76%", role: "RB" },
  { id: "CDM", x: "50%", y: "64%", role: "CDM" },
  { id: "CM1", x: "25%", y: "50%", role: "CM" },
  { id: "CM2", x: "75%", y: "50%", role: "CM" },
  { id: "LW",  x: "12%", y: "26%", role: "LW" },
  { id: "ST",  x: "50%", y: "20%", role: "ST" },
  { id: "RW",  x: "88%", y: "26%", role: "RW" },
];

type SpinPhase = "idle" | "spinning" | "result" | "picking";

function SpinWheel({ onResult }: { onResult: (team: Team) => void }) {
  const [displayIdx, setDisplayIdx] = useState(0);
  const [phase, setPhase] = useState<"fast" | "slow" | "done">("fast");
  const winnerIdxRef = useRef(Math.floor(Math.random() * TEAMS.length));

  useEffect(() => {
    const winnerIdx = winnerIdxRef.current;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    // Build a schedule: fast phase then slow phase landing on winner
    let elapsed = 0;

    // Fast phase: 22 ticks at 60-100ms
    for (let i = 0; i < 22; i++) {
      const delay = 60 + i * 4;
      elapsed += delay;
      const idx = (winnerIdx + 22 - i) % TEAMS.length;
      timeouts.push(
        setTimeout(() => {
          setDisplayIdx(idx);
          if (i === 10) setPhase("slow");
        }, elapsed)
      );
    }

    // Slow phase: 5 ticks slowing down to winner
    const slowDelays = [160, 220, 290, 360, 420];
    for (let i = 0; i < slowDelays.length; i++) {
      elapsed += slowDelays[i];
      const idx = i === slowDelays.length - 1 ? winnerIdx : (winnerIdx + slowDelays.length - 1 - i) % TEAMS.length;
      timeouts.push(
        setTimeout(() => {
          setDisplayIdx(idx);
          if (i === slowDelays.length - 1) {
            setPhase("done");
            setTimeout(() => onResult(TEAMS[winnerIdx]), 500);
          }
        }, elapsed)
      );
    }

    return () => timeouts.forEach(clearTimeout);
  }, [onResult]);

  const team = TEAMS[displayIdx];
  const scaleClass = phase === "done" ? "scale-105" : phase === "slow" ? "scale-100" : "scale-95";

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <p className="text-white/50 text-sm uppercase tracking-widest">Drawing team…</p>
      <div
        className={`w-72 rounded-2xl bg-gradient-to-br ${team.bgClass} p-8 text-center transform transition-transform duration-200 ${scaleClass} shadow-2xl`}
        style={{ border: `2px solid ${team.borderColor}`, boxShadow: `0 0 30px ${team.borderColor}44` }}
      >
        <div
          className="text-5xl font-display font-bold tracking-wider mb-1 transition-none"
          style={{ color: team.textColor, textShadow: `0 0 20px ${team.textColor}88` }}
        >
          {team.label}
        </div>
        <div className="text-white/60 text-lg font-light tracking-widest">{team.year}</div>
      </div>
      {phase === "done" && (
        <p className="text-white/70 text-sm animate-pulse">Selected!</p>
      )}
    </div>
  );
}

function TeamBadge({ team }: { team: Team }) {
  return (
    <div
      className={`w-full rounded-xl bg-gradient-to-r ${team.bgClass} p-5 flex items-center justify-between`}
      style={{ border: `1px solid ${team.borderColor}66` }}
    >
      <div>
        <div className="text-2xl font-display font-bold" style={{ color: team.textColor }}>
          {team.label}
        </div>
        <div className="text-white/60 text-sm">{team.year} · UCL Winners</div>
      </div>
      <div
        className="px-3 py-1 rounded text-xs font-bold uppercase tracking-widest"
        style={{ background: `${team.borderColor}33`, color: team.borderColor, border: `1px solid ${team.borderColor}66` }}
      >
        LOCKED
      </div>
    </div>
  );
}

export default function SquadBuilder() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [managerName, setManagerName] = useState("");
  const [squad, setSquad] = useState<Partial<Record<Position, Player>>>({});
  const [positionTeams, setPositionTeams] = useState<Partial<Record<Position, Team>>>({});
  const [selectedSlot, setSelectedSlot] = useState<Position | null>(null);
  const [spinPhase, setSpinPhase] = useState<SpinPhase>("idle");
  const [spunTeam, setSpunTeam] = useState<Team | null>(null);
  const [search, setSearch] = useState("");

  const { data: players, isLoading: isLoadingPlayers } = useListPlayers();
  const createCampaign = useCreateCampaign();

  const isComplete = Object.keys(squad).length === 11 && managerName.trim().length > 0;

  const stats = useMemo(() => {
    let attack = 0, midfield = 0, defence = 0;
    let attackCount = 0, midfieldCount = 0, defenceCount = 0;
    let chemistry = 0;
    const clubs = new Map<string, number>();

    Object.entries(squad).forEach(([pos, player]) => {
      if (!player) return;
      if (["LW", "ST", "RW"].includes(pos)) { attack += player.overall; attackCount++; }
      if (["CDM", "CM1", "CM2"].includes(pos)) { midfield += player.overall; midfieldCount++; }
      if (["GK", "LB", "CB1", "CB2", "RB"].includes(pos)) { defence += player.overall; defenceCount++; }
      clubs.set(player.club + player.season, (clubs.get(player.club + player.season) || 0) + 1);
    });

    const avgAttack = attackCount > 0 ? attack / attackCount : 0;
    const avgMid = midfieldCount > 0 ? midfield / midfieldCount : 0;
    const avgDef = defenceCount > 0 ? defence / defenceCount : 0;
    const strength = Math.round(avgAttack * 0.4 + avgMid * 0.3 + avgDef * 0.3);

    let maxClub = 0;
    clubs.forEach(c => { if (c > maxClub) maxClub = c; });
    if (maxClub >= 2) chemistry += 5;
    if (maxClub >= 3) chemistry += 10;
    if (maxClub >= 5) chemistry += 5;

    return { strength, chemistry: Math.min(20, chemistry), total: strength + Math.min(20, chemistry) };
  }, [squad]);

  const handleClickSlot = (posId: Position) => {
    setSelectedSlot(posId);
    setSpunTeam(null);
    setSearch("");
    setSpinPhase("spinning");
  };

  const handleSpinResult = (team: Team) => {
    setSpunTeam(team);
    setSpinPhase("result");
    setTimeout(() => setSpinPhase("picking"), 600);
  };

  const handleRespin = () => {
    setSpunTeam(null);
    setSearch("");
    setSpinPhase("spinning");
  };

  const handleSelectPlayer = (player: Player) => {
    if (!selectedSlot) return;
    setSquad(prev => ({ ...prev, [selectedSlot]: player }));
    if (spunTeam) {
      setPositionTeams(prev => ({ ...prev, [selectedSlot]: spunTeam }));
    }
    setSelectedSlot(null);
    setSpunTeam(null);
    setSpinPhase("idle");
    setSearch("");
  };

  const handleCloseDialog = (open: boolean) => {
    if (!open) {
      setSelectedSlot(null);
      setSpunTeam(null);
      setSpinPhase("idle");
      setSearch("");
    }
  };

  const filteredPlayers = useMemo(() => {
    if (!players || !selectedSlot || !spunTeam) return [];
    const role = selectedSlot.replace(/[0-9]/g, "");
    const alreadyPicked = new Set(
      Object.entries(squad)
        .filter(([pos]) => pos !== selectedSlot)
        .map(([, p]) => p?.id)
        .filter(Boolean)
    );
    return players.filter(p => {
      const matchesTeam = p.club === spunTeam.club && p.season === spunTeam.season;
      const matchesPos = p.position === role;
      const notPicked = !alreadyPicked.has(p.id);
      const matchesSearch = !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.nationality.toLowerCase().includes(search.toLowerCase());
      return matchesTeam && matchesPos && notPicked && matchesSearch;
    });
  }, [players, selectedSlot, spunTeam, squad, search]);

  const handleStart = () => {
    if (!isComplete) return;
    const formattedSquad = Object.entries(squad).map(([pos, player]) => ({
      position: pos.replace(/[0-9]/g, ""),
      playerId: player!.id,
    }));
    createCampaign.mutate(
      { data: { managerName, squad: formattedSquad } },
      {
        onSuccess: (data) => {
          toast({ title: "Campaign Created!", description: "Your legendary journey begins." });
          setLocation(`/campaign/${data.id}`);
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Failed to create campaign." });
        },
      }
    );
  };

  const posLabel = selectedSlot?.replace(/[0-9]/g, "") ?? "";

  return (
    <div className="min-h-screen pt-8 pb-24 px-4 container mx-auto">
      <div className="flex flex-col lg:flex-row gap-8">

        {/* Pitch */}
        <div className="flex-1 relative aspect-[2/3] lg:aspect-[3/4] max-w-2xl mx-auto w-full bg-gradient-to-b from-green-900 to-green-950 border-4 border-white/20 rounded-xl overflow-hidden shadow-2xl">
          {/* Pitch lines */}
          <div className="absolute inset-0 opacity-25 pointer-events-none">
            <div className="absolute top-1/2 w-full h-px bg-white" />
            <div className="absolute top-1/2 left-1/2 w-32 h-32 border border-white rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute top-0 left-1/2 w-48 h-28 border border-white -translate-x-1/2" />
            <div className="absolute bottom-0 left-1/2 w-48 h-28 border border-white -translate-x-1/2" />
          </div>

          {/* Position slots */}
          {POSITIONS.map(pos => {
            const player = squad[pos.id as Position];
            const slotTeam = positionTeams[pos.id as Position];
            return (
              <div
                key={pos.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 cursor-pointer group"
                style={{ left: pos.x, top: pos.y }}
                onClick={() => handleClickSlot(pos.id as Position)}
              >
                {player ? (
                  <div
                    className="w-16 h-20 rounded flex flex-col items-center justify-center p-1 relative overflow-hidden group-hover:scale-105 transition-transform"
                    style={{
                      background: slotTeam ? `linear-gradient(135deg, #0a0f1a 60%, ${slotTeam.borderColor}33)` : "rgba(0,0,0,0.8)",
                      border: `1px solid ${slotTeam ? slotTeam.borderColor + "88" : "rgba(212,175,55,0.4)"}`,
                    }}
                  >
                    <div className="absolute top-0 left-0 w-full h-0.5" style={{ background: slotTeam ? slotTeam.borderColor : "hsl(46 65% 52%)" }} />
                    <span className="font-bold text-lg" style={{ color: slotTeam ? slotTeam.textColor : "hsl(46 65% 52%)" }}>
                      {player.overall}
                    </span>
                    <span className="text-[9px] text-white/80 font-medium truncate w-full text-center leading-tight">
                      {player.name.split(" ").pop()}
                    </span>
                    <span className="text-[8px] text-white/40">{pos.role}</span>
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full border-2 border-dashed border-white/30 bg-black/20 flex items-center justify-center group-hover:border-yellow-400/60 group-hover:bg-yellow-400/10 transition-all backdrop-blur-sm">
                    <span className="text-white/50 text-xs font-bold">{pos.role}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 flex flex-col gap-5">
          <div className="glass-panel p-5 rounded-xl">
            <h2 className="text-lg font-display mb-3">Manager Name</h2>
            <Input
              placeholder="Enter your name"
              value={managerName}
              onChange={e => setManagerName(e.target.value)}
              className="bg-black/50 border-white/10 text-white placeholder:text-white/30"
            />
          </div>

          <div className="glass-panel p-5 rounded-xl">
            <h2 className="text-lg font-display mb-4">How to build</h2>
            <ol className="text-sm text-white/60 space-y-2 list-none">
              <li className="flex gap-2"><span className="text-yellow-400 font-bold">1.</span> Click any position on the pitch</li>
              <li className="flex gap-2"><span className="text-yellow-400 font-bold">2.</span> A wheel spins to pick a historic UCL team</li>
              <li className="flex gap-2"><span className="text-yellow-400 font-bold">3.</span> Choose from that team's players at that position</li>
            </ol>
          </div>

          <div className="glass-panel p-5 rounded-xl">
            <h2 className="text-lg font-display mb-4">Team Rating</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-white/60 flex items-center gap-2 text-sm"><Target className="w-3.5 h-3.5 text-red-400" /> Strength</span>
                <span className="text-xl font-bold text-white">{stats.strength || "—"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/60 flex items-center gap-2 text-sm"><Zap className="w-3.5 h-3.5 text-blue-400" /> Chemistry</span>
                <span className="text-xl font-bold text-blue-400">+{stats.chemistry}</span>
              </div>
              <div className="pt-3 border-t border-white/10 flex justify-between items-center">
                <span className="text-white font-bold text-sm">Final Rating</span>
                <span className="text-3xl gold-text">{stats.total || "—"}</span>
              </div>
            </div>
            <Button
              className="w-full mt-5 bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-none"
              size="lg"
              disabled={!isComplete || createCampaign.isPending}
              onClick={handleStart}
            >
              {createCampaign.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "START CAMPAIGN"}
            </Button>
            {!isComplete && (
              <p className="text-xs text-center text-white/40 mt-2">
                {Object.keys(squad).length}/11 players · {managerName.trim() ? "" : "enter manager name"}
              </p>
            )}
          </div>

          {/* Filled positions summary */}
          {Object.keys(squad).length > 0 && (
            <div className="glass-panel p-4 rounded-xl">
              <h2 className="text-sm font-display text-white/60 mb-3 uppercase tracking-wider">Squad</h2>
              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                {POSITIONS.filter(p => squad[p.id as Position]).map(p => {
                  const player = squad[p.id as Position]!;
                  const team = positionTeams[p.id as Position];
                  return (
                    <div
                      key={p.id}
                      className="flex items-center gap-2 text-sm cursor-pointer hover:bg-white/5 rounded px-1 py-0.5 transition-colors"
                      onClick={() => handleClickSlot(p.id as Position)}
                    >
                      <span
                        className="w-8 text-center text-xs font-bold rounded"
                        style={{
                          color: team ? team.textColor : "hsl(46 65% 52%)",
                          background: team ? `${team.borderColor}22` : "rgba(212,175,55,0.1)",
                        }}
                      >
                        {p.role}
                      </span>
                      <span className="text-white/80 flex-1 truncate">{player.name}</span>
                      <span className="text-white/40 text-xs">{player.overall}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Spin Dialog */}
      <Dialog open={!!selectedSlot} onOpenChange={handleCloseDialog}>
        <DialogContent className="bg-background/95 backdrop-blur-xl border-white/10 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display flex items-center gap-2">
              Select <span className="text-primary mx-1">{posLabel}</span>
              {spunTeam && <span className="text-base text-white/50 font-normal normal-case">— {spunTeam.label} {spunTeam.year}</span>}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Spin to pick a historic UCL team, then choose a player from that team for this position.
            </DialogDescription>
          </DialogHeader>

          {/* Spinning phase */}
          {(spinPhase === "spinning" || spinPhase === "result") && (
            <SpinWheel key={`${selectedSlot}-${Date.now()}`} onResult={handleSpinResult} />
          )}

          {/* Picking phase */}
          {spinPhase === "picking" && spunTeam && (
            <div className="space-y-4">
              <TeamBadge team={spunTeam} />

              <div className="flex gap-2 items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <Input
                    placeholder="Search players…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9 bg-black/50 border-white/10 text-white"
                  />
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="border-white/10 bg-black/30 hover:bg-white/10 shrink-0"
                  onClick={handleRespin}
                  title="Re-spin for a different team"
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>

              {isLoadingPlayers ? (
                <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : filteredPlayers.length === 0 ? (
                <div className="text-center py-8 space-y-3">
                  <p className="text-white/50">No {posLabel} players found for {spunTeam.label} {spunTeam.year}</p>
                  <Button variant="outline" className="border-white/20" onClick={handleRespin}>
                    <RefreshCw className="w-4 h-4 mr-2" /> Re-spin
                  </Button>
                </div>
              ) : (
                <div className="max-h-[50vh] overflow-y-auto pr-1 space-y-2">
                  {filteredPlayers.map(player => (
                    <div
                      key={player.id}
                      className="flex items-center gap-3 p-3 rounded-lg border border-white/5 bg-black/20 hover:bg-white/5 hover:border-white/20 cursor-pointer transition-all group"
                      onClick={() => handleSelectPlayer(player)}
                      style={{ borderLeftColor: spunTeam.borderColor, borderLeftWidth: 3 }}
                    >
                      <div
                        className="w-12 h-12 rounded flex items-center justify-center shrink-0 font-bold text-xl"
                        style={{ background: `${spunTeam.borderColor}22`, color: spunTeam.textColor, border: `1px solid ${spunTeam.borderColor}44` }}
                      >
                        {player.overall}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-white truncate">{player.name}</div>
                        <div className="text-xs text-white/40">{player.nationality}</div>
                      </div>
                      <div className="hidden sm:flex gap-3 text-[11px] text-white/40">
                        {[
                          ["PAC", player.pace],
                          ["SHO", player.shooting],
                          ["PAS", player.passing],
                          ["DRI", player.dribbling],
                          ["DEF", player.defending],
                          ["PHY", player.physical],
                        ].map(([label, val]) => (
                          <div key={label as string} className="flex flex-col items-center gap-0.5">
                            <span>{label}</span>
                            <span className="text-white/80 font-medium">{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
