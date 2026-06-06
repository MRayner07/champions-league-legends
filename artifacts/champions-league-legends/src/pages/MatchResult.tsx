import { useParams, useLocation } from "wouter";
import { useGetCampaignMatches, getGetCampaignMatchesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowRight } from "lucide-react";

export default function MatchResult() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const matchId = parseInt(params.matchId || "0", 10);
  const [, setLocation] = useLocation();

  const { data: matches, isLoading } = useGetCampaignMatches(id, { query: { enabled: !!id, queryKey: getGetCampaignMatchesQueryKey(id) } });

  if (isLoading) {
    return <div className="min-h-screen flex justify-center items-center text-primary animate-pulse">Loading Match Data...</div>;
  }

  const match = matches?.find(m => m.id === matchId);

  if (!match) {
    return <div className="min-h-screen flex justify-center items-center">Match not found</div>;
  }

  const handleContinue = () => {
    if (match.result === "DRAW" && match.phase !== "league") {
      setLocation(`/campaign/${id}/penalties/${matchId}`);
    } else {
      setLocation(`/campaign/${id}`);
    }
  };

  const isWin = match.result === "WIN";
  const isLoss = match.result === "LOSS";
  const isDraw = match.result === "DRAW";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full space-y-8 animate-in fade-in zoom-in-95 duration-700">
        
        <div className="text-center space-y-2">
          <p className="text-primary font-display uppercase tracking-widest">{match.phase}</p>
          <p className="text-white/50 text-sm uppercase tracking-wider">{match.round}</p>
        </div>

        <div className="glass-panel p-8 md:p-12 rounded-2xl relative overflow-hidden">
          {/* Background glow based on result */}
          <div className={`absolute inset-0 opacity-10 bg-gradient-to-t ${isWin ? 'from-green-500' : isLoss ? 'from-red-500' : 'from-blue-500'} to-transparent`} />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12">
            
            <div className="flex-1 text-center md:text-right">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">Your XI</h2>
              <p className="text-white/50">Overall: <span className="text-primary">92</span></p> {/* Hardcoded for UI sake, should derive from campaign */}
            </div>

            <div className="flex items-center justify-center gap-6">
              <div className={`text-6xl md:text-8xl font-display font-bold ${isWin ? 'text-green-400' : isLoss ? 'text-white/50' : 'text-white'}`}>
                {match.playerScore}
              </div>
              <div className="text-4xl text-white/20 font-light">-</div>
              <div className={`text-6xl md:text-8xl font-display font-bold ${isLoss ? 'text-red-400' : isWin ? 'text-white/50' : 'text-white'}`}>
                {match.opponentScore}
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">{match.opponent}</h2>
              <p className="text-white/50">Overall: <span className="text-white">{match.opponentOverall}</span></p>
            </div>
            
          </div>
          
          {match.extraTime && (
            <div className="text-center mt-6 text-primary font-bold text-sm tracking-widest uppercase">
              After Extra Time {match.penalties && "& Penalties"}
            </div>
          )}
        </div>

        <div className="glass-panel p-6 rounded-xl mt-8">
          <h3 className="font-display text-xl gold-text mb-6 uppercase tracking-wider border-b border-white/10 pb-2">Match Timeline</h3>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {match.events.map((event, index) => (
              <div key={index} className="flex gap-4 items-start animate-in slide-in-from-bottom-4" style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'both' }}>
                <div className="text-primary font-bold w-12 text-right shrink-0">{event.split(' ')[0]}</div>
                <div className="text-white/80">{event.substring(event.indexOf(' ') + 1)}</div>
              </div>
            ))}
            {match.events.length === 0 && (
              <div className="text-center text-white/50 py-4">No major events recorded.</div>
            )}
          </div>
        </div>

        <div className="flex justify-center pt-8">
          <Button 
            size="lg" 
            className="text-lg px-12 py-6 bg-white text-black hover:bg-white/90 font-bold tracking-wider rounded-none"
            onClick={handleContinue}
          >
            {match.result === "DRAW" && match.phase !== "league" ? (
              <span className="flex items-center gap-2">PENALTY SHOOTOUT <ArrowRight className="w-5 h-5" /></span>
            ) : (
              <span className="flex items-center gap-2">CONTINUE <ChevronRight className="w-5 h-5" /></span>
            )}
          </Button>
        </div>

      </div>
    </div>
  );
}
