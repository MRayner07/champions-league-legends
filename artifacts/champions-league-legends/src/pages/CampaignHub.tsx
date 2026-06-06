import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useGetCampaign, useGetCampaignMatches, useGetCampaignStats, useGetLeagueTable, useSimulateMatch, getGetCampaignQueryKey, getGetCampaignMatchesQueryKey, getGetCampaignStatsQueryKey, getGetLeagueTableQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Loader2, Shield, Sword, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function CampaignHub() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: campaign, isLoading: isCampaignLoading } = useGetCampaign(id, { query: { enabled: !!id, queryKey: getGetCampaignQueryKey(id) } });
  const { data: matches } = useGetCampaignMatches(id, { query: { enabled: !!id, queryKey: getGetCampaignMatchesQueryKey(id) } });
  const { data: stats } = useGetCampaignStats(id, { query: { enabled: !!id, queryKey: getGetCampaignStatsQueryKey(id) } });
  const { data: leagueTable } = useGetLeagueTable(id, { query: { enabled: !!id && campaign?.phase === 'league', queryKey: getGetLeagueTableQueryKey(id) } });

  const simulateMatch = useSimulateMatch();

  useEffect(() => {
    if (campaign?.status === "eliminated") setLocation(`/campaign/${id}/eliminated`);
    if (campaign?.status === "completed") setLocation(`/campaign/${id}/trophy`);
  }, [campaign?.status, id, setLocation]);

  if (isCampaignLoading) {
    return <div className="min-h-screen flex justify-center items-center"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  }

  if (!campaign) {
    return <div className="min-h-screen flex justify-center items-center">Campaign not found</div>;
  }

  if (campaign.status === "eliminated" || campaign.status === "completed") {
    return null;
  }

  const PHASE_LABELS: Record<string, string> = {
    league: "League Phase",
    playoff: "Knockout Playoffs",
    R16: "Round of 16",
    QF: "Quarter-Final",
    SF: "Semi-Final",
    Final: "Final",
    winner: "Champions!",
  };

  const handleSimulateMatch = () => {
    let nextRound = "";
    if (campaign.phase === "league") {
      nextRound = `Matchday ${campaign.matchesPlayed + 1}`;
    } else {
      nextRound = campaign.phase;
    }

    simulateMatch.mutate({ id, data: { round: nextRound } }, {
      onSuccess: (result) => {
        queryClient.invalidateQueries({ queryKey: getGetCampaignQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetCampaignMatchesQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetCampaignStatsQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetLeagueTableQueryKey(id) });
        
        // Navigate to match result screen
        setLocation(`/campaign/${id}/match/${result.match.id}`);
      },
      onError: () => {
        toast({ variant: "destructive", title: "Simulation Failed", description: "Could not simulate the next match." });
      }
    });
  };

  const currentRoundName = campaign.phase === "league" ? `Matchday ${campaign.matchesPlayed + 1} of 8` : PHASE_LABELS[campaign.phase] ?? campaign.phase;

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-4xl font-display font-bold text-white uppercase tracking-tight">{campaign.managerName}'s XI</h1>
          <p className="text-xl text-primary font-display mt-2">{PHASE_LABELS[campaign.phase] ?? campaign.phase}</p>
        </div>
        
        <div className="flex gap-6 glass-panel px-6 py-3 rounded-lg">
          <div className="flex flex-col items-center">
            <span className="text-white/50 text-xs">Rating</span>
            <span className="text-2xl font-bold gold-text">{campaign.finalScore}</span>
          </div>
          <div className="w-px bg-white/10" />
          <div className="flex flex-col items-center">
            <span className="text-white/50 text-xs">W-D-L</span>
            <span className="text-xl font-bold text-white">{campaign.wins}-{campaign.draws}-{campaign.losses}</span>
          </div>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-8 rounded-xl flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
            
            <h2 className="text-3xl font-display uppercase tracking-widest text-white">Next Match</h2>
            <p className="text-lg text-primary">{currentRoundName}</p>
            
            <Button 
              size="lg" 
              className="text-xl px-12 py-8 bg-primary text-primary-foreground hover:bg-primary/90 font-bold tracking-wider rounded-none mt-4 shadow-[0_0_30px_-10px_rgba(212,175,55,0.5)]"
              onClick={handleSimulateMatch}
              disabled={simulateMatch.isPending}
            >
              {simulateMatch.isPending ? (
                <div className="flex items-center gap-3">
                  <Loader2 className="w-6 h-6 animate-spin" /> SIMULATING...
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Sword className="w-6 h-6" /> SIMULATE NEXT MATCH
                </div>
              )}
            </Button>
          </div>

          <div className="glass-panel p-6 rounded-xl">
            <h3 className="text-xl font-display gold-text mb-4">Recent Matches</h3>
            <div className="space-y-3">
              {matches && matches.length > 0 ? (
                matches.slice().reverse().map((match) => (
                  <div key={match.id} className="flex items-center justify-between p-4 bg-black/30 border border-white/5 rounded">
                    <span className="text-white/50 w-24 text-sm">{match.round}</span>
                    <div className="flex items-center gap-4 flex-1 justify-center">
                      <span className="font-bold text-right flex-1 truncate">Your XI</span>
                      <div className="flex items-center justify-center gap-2 font-display text-xl bg-black px-4 py-1 rounded border border-white/10 min-w-[80px]">
                        <span className={match.playerScore > match.opponentScore ? 'text-primary' : 'text-white'}>{match.playerScore}</span>
                        <span className="text-white/30">-</span>
                        <span className={match.opponentScore > match.playerScore ? 'text-primary' : 'text-white'}>{match.opponentScore}</span>
                      </div>
                      <span className="font-bold text-left flex-1 truncate text-white/70">{match.opponent}</span>
                    </div>
                    <div className="w-16 flex justify-end">
                      <Button variant="link" className="text-xs text-primary" onClick={() => setLocation(`/campaign/${id}/match/${match.id}`)}>
                        Details
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-white/50 py-4">No matches played yet.</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {campaign.phase === "league" && leagueTable && (
            <div className="glass-panel p-6 rounded-xl overflow-hidden flex flex-col h-[600px]">
              <h3 className="text-xl font-display gold-text mb-4">League Table</h3>
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <table className="w-full text-sm text-left">
                  <thead className="sticky top-0 bg-[#0B0F19] text-white/50 border-b border-white/10">
                    <tr>
                      <th className="py-2 pl-2 w-8">#</th>
                      <th className="py-2">Team</th>
                      <th className="py-2 text-center w-8">P</th>
                      <th className="py-2 text-center w-8">GD</th>
                      <th className="py-2 text-right pr-2 w-8">Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leagueTable.map((row, index) => (
                      <tr 
                        key={row.team} 
                        className={`border-b border-white/5 ${row.isPlayer ? 'bg-primary/20' : 'hover:bg-white/5'} ${index < 8 ? 'border-l-2 border-l-primary' : index < 24 ? 'border-l-2 border-l-blue-400' : ''}`}
                      >
                        <td className="py-2 pl-2 text-white/50">{index + 1}</td>
                        <td className={`py-2 font-medium truncate max-w-[120px] ${row.isPlayer ? 'text-primary' : 'text-white'}`}>
                          {row.isPlayer ? "Your XI" : row.team}
                        </td>
                        <td className="py-2 text-center text-white/70">{row.played}</td>
                        <td className="py-2 text-center text-white/70">{row.goalsFor - row.goalsAgainst > 0 ? `+${row.goalsFor - row.goalsAgainst}` : row.goalsFor - row.goalsAgainst}</td>
                        <td className="py-2 text-right pr-2 font-bold">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 text-xs flex gap-4 text-white/50">
                <div className="flex items-center gap-1"><div className="w-2 h-2 bg-primary rounded-full"></div> Top 8 (R16)</div>
                <div className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-400 rounded-full"></div> 9-24 (Playoffs)</div>
              </div>
            </div>
          )}

          {stats && (
            <div className="glass-panel p-6 rounded-xl">
              <h3 className="text-xl font-display gold-text mb-4">Campaign Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/30 p-4 rounded border border-white/5 text-center">
                  <div className="text-white/50 text-xs uppercase tracking-wider mb-1">Goals For</div>
                  <div className="text-2xl font-bold text-white">{stats.goalsFor}</div>
                </div>
                <div className="bg-black/30 p-4 rounded border border-white/5 text-center">
                  <div className="text-white/50 text-xs uppercase tracking-wider mb-1">Goals Against</div>
                  <div className="text-2xl font-bold text-white">{stats.goalsAgainst}</div>
                </div>
                <div className="bg-black/30 p-4 rounded border border-white/5 text-center">
                  <div className="text-white/50 text-xs uppercase tracking-wider mb-1">Clean Sheets</div>
                  <div className="text-2xl font-bold text-white">{stats.cleanSheets}</div>
                </div>
                <div className="bg-black/30 p-4 rounded border border-white/5 text-center">
                  <div className="text-white/50 text-xs uppercase tracking-wider mb-1">Win Rate</div>
                  <div className="text-2xl font-bold text-primary">
                    {stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
