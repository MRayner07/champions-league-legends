import { useParams, Link } from "wouter";
import { useGetCampaign, useGetCampaignStats, getGetCampaignQueryKey, getGetCampaignStatsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { RotateCcw, Home, Skull } from "lucide-react";

export default function Eliminated() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: campaign, isLoading: isLoadingCampaign } = useGetCampaign(id, { query: { enabled: !!id, queryKey: getGetCampaignQueryKey(id) } });
  const { data: stats, isLoading: isLoadingStats } = useGetCampaignStats(id, { query: { enabled: !!id, queryKey: getGetCampaignStatsQueryKey(id) } });

  if (isLoadingCampaign || isLoadingStats) {
    return <div className="min-h-screen flex justify-center items-center text-red-500 animate-pulse font-display text-2xl tracking-widest">Processing...</div>;
  }

  if (!campaign || !stats) {
    return <div className="min-h-screen flex justify-center items-center">Campaign data not found</div>;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-900/20 via-background to-background" />

      <div className="max-w-2xl w-full z-10 space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
        
        <div className="text-center space-y-6">
          <div className="flex justify-center mb-8">
            <div className="p-6 rounded-full bg-red-500/10 border border-red-500/30">
              <Skull className="w-24 h-24 text-red-500" />
            </div>
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold text-red-500 uppercase tracking-tight drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
            ELIMINATED
          </h1>
          <p className="text-xl text-white/70 font-light tracking-wide">
            The European dream ends in the <span className="text-white font-bold">{campaign.phase}</span>.
          </p>
        </div>

        <div className="glass-panel p-8 rounded-xl space-y-6 border-red-500/20">
          <h3 className="font-display text-xl text-white uppercase tracking-widest border-b border-white/10 pb-4 text-center">Campaign Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-white/50 text-xs uppercase tracking-wider">Matches</p>
              <p className="text-2xl font-bold text-white">{stats.gamesPlayed}</p>
            </div>
            <div>
              <p className="text-white/50 text-xs uppercase tracking-wider">W-D-L</p>
              <p className="text-2xl font-bold text-white">{stats.wins}-{stats.draws}-{stats.losses}</p>
            </div>
            <div>
              <p className="text-white/50 text-xs uppercase tracking-wider">Goals</p>
              <p className="text-2xl font-bold text-white">{stats.goalsFor}</p>
            </div>
            <div>
              <p className="text-white/50 text-xs uppercase tracking-wider">Conceded</p>
              <p className="text-2xl font-bold text-red-400">{stats.goalsAgainst}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-6 pt-8">
          <Link href="/squad-builder">
            <Button size="lg" className="w-full sm:w-auto px-8 py-6 bg-white text-black hover:bg-white/90 font-bold tracking-wider rounded-none">
              <RotateCcw className="w-5 h-5 mr-2" /> TRY AGAIN
            </Button>
          </Link>
          <Link href="/">
            <Button size="lg" variant="ghost" className="w-full sm:w-auto px-8 py-6 text-white/50 hover:text-white font-bold tracking-wider rounded-none">
              <Home className="w-5 h-5 mr-2" /> RETURN TO HOME
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}
