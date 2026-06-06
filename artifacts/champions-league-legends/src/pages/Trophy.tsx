import { useParams, Link } from "wouter";
import { useGetCampaign, useGetCampaignStats, getGetCampaignQueryKey, getGetCampaignStatsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Trophy as TrophyIcon, Medal, Shield, Flame, Star, Home, RotateCcw } from "lucide-react";

export default function Trophy() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: campaign, isLoading: isLoadingCampaign } = useGetCampaign(id, { query: { enabled: !!id, queryKey: getGetCampaignQueryKey(id) } });
  const { data: stats, isLoading: isLoadingStats } = useGetCampaignStats(id, { query: { enabled: !!id, queryKey: getGetCampaignStatsQueryKey(id) } });

  if (isLoadingCampaign || isLoadingStats) {
    return <div className="min-h-screen flex justify-center items-center text-primary animate-pulse font-display text-2xl tracking-widest">Lifting Trophy...</div>;
  }

  if (!campaign || !stats) {
    return <div className="min-h-screen flex justify-center items-center">Campaign data not found</div>;
  }

  const isInvincible = stats.unbeaten;
  const isPerfectLeague = campaign.wins >= 8 && stats.gamesPlayed >= 8 && stats.losses === 0 && stats.draws === 0; // rough check
  const noGoalsConceded = stats.goalsAgainst === 0;
  
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 py-12 relative overflow-hidden">
      {/* Confetti / background effects could go here */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-background to-background" />

      <div className="max-w-4xl w-full z-10 space-y-12 animate-in fade-in slide-in-from-bottom-16 duration-1000">
        
        <div className="text-center space-y-6">
          <div className="flex justify-center animate-bounce">
            <TrophyIcon className="w-32 h-32 text-primary" style={{ filter: "drop-shadow(0 0 30px rgba(212, 175, 55, 0.8))" }} />
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold gold-text uppercase tracking-tight">
            CHAMPIONS OF EUROPE
          </h1>
          <p className="text-2xl text-white font-light tracking-wide">
            {campaign.managerName}'s XI has conquered the continent
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="glass-panel p-8 rounded-xl space-y-6 border-primary/30">
            <h3 className="font-display text-2xl text-white uppercase tracking-widest border-b border-white/10 pb-4">Campaign Stats</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-white/50 text-sm uppercase tracking-wider">Games</p>
                <p className="text-3xl font-bold text-white">{stats.gamesPlayed}</p>
              </div>
              <div>
                <p className="text-white/50 text-sm uppercase tracking-wider">W-D-L</p>
                <p className="text-3xl font-bold text-white">{stats.wins}-{stats.draws}-{stats.losses}</p>
              </div>
              <div>
                <p className="text-white/50 text-sm uppercase tracking-wider">Goals For</p>
                <p className="text-3xl font-bold text-primary">{stats.goalsFor}</p>
              </div>
              <div>
                <p className="text-white/50 text-sm uppercase tracking-wider">Goals Against</p>
                <p className="text-3xl font-bold text-white">{stats.goalsAgainst}</p>
              </div>
              <div>
                <p className="text-white/50 text-sm uppercase tracking-wider">Clean Sheets</p>
                <p className="text-3xl font-bold text-white">{stats.cleanSheets}</p>
              </div>
              <div>
                <p className="text-white/50 text-sm uppercase tracking-wider">Team Rating</p>
                <p className="text-3xl font-bold gold-text">{campaign.finalScore}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel p-8 rounded-xl space-y-6">
            <h3 className="font-display text-2xl text-white uppercase tracking-widest border-b border-white/10 pb-4">Achievements</h3>
            <div className="space-y-4">
              {isInvincible && (
                <div className="flex items-center gap-4 text-primary animate-pulse-slow">
                  <Shield className="w-8 h-8 shrink-0" />
                  <div>
                    <p className="font-bold text-lg uppercase tracking-wide">Invincible</p>
                    <p className="text-white/70 text-sm">Won the title without a single defeat.</p>
                  </div>
                </div>
              )}
              {isPerfectLeague && (
                <div className="flex items-center gap-4 text-primary">
                  <Flame className="w-8 h-8 shrink-0" />
                  <div>
                    <p className="font-bold text-lg uppercase tracking-wide">Perfect Campaign</p>
                    <p className="text-white/70 text-sm">100% win record.</p>
                  </div>
                </div>
              )}
              {noGoalsConceded && (
                <div className="flex items-center gap-4 text-primary">
                  <Medal className="w-8 h-8 shrink-0" />
                  <div>
                    <p className="font-bold text-lg uppercase tracking-wide">Iron Defense</p>
                    <p className="text-white/70 text-sm">Zero goals conceded throughout.</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-4 text-white">
                <Star className="w-8 h-8 shrink-0 text-white/50" />
                <div>
                  <p className="font-bold text-lg uppercase tracking-wide">Legend Builder</p>
                  <p className="text-white/70 text-sm">Assembled a legendary squad.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-6 pt-8">
          <Link href="/squad-builder">
            <Button size="lg" className="w-full sm:w-auto px-8 py-6 bg-primary text-primary-foreground hover:bg-primary/90 font-bold tracking-wider rounded-none">
              <RotateCcw className="w-5 h-5 mr-2" /> NEW CAMPAIGN
            </Button>
          </Link>
          <Link href="/leaderboard">
            <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 py-6 bg-transparent border-primary/50 text-primary hover:bg-primary/10 font-bold tracking-wider rounded-none">
              <TrophyIcon className="w-5 h-5 mr-2" /> VIEW LEADERBOARD
            </Button>
          </Link>
          <Link href="/">
            <Button size="lg" variant="ghost" className="w-full sm:w-auto px-8 py-6 text-white/70 hover:text-white font-bold tracking-wider rounded-none">
              <Home className="w-5 h-5 mr-2" /> HOME
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}
