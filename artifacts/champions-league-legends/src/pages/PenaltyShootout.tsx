import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetCampaign, useSimulatePenaltyShootout, getGetCampaignQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Loader2, Crosshair } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function PenaltyShootout() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const matchId = parseInt(params.matchId || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: campaign, isLoading } = useGetCampaign(id, { query: { enabled: !!id, queryKey: getGetCampaignQueryKey(id) } });
  const simulatePenalties = useSimulatePenaltyShootout();

  const [selectedTakers, setSelectedTakers] = useState<number[]>([]);

  if (isLoading) {
    return <div className="min-h-screen flex justify-center items-center"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  }

  if (!campaign) {
    return <div>Campaign not found</div>;
  }

  const toggleTaker = (playerId: number) => {
    if (selectedTakers.includes(playerId)) {
      setSelectedTakers(selectedTakers.filter(id => id !== playerId));
    } else {
      if (selectedTakers.length < 5) {
        setSelectedTakers([...selectedTakers, playerId]);
      }
    }
  };

  const handleSimulate = () => {
    if (selectedTakers.length < 5) return;

    simulatePenalties.mutate({ id, data: { matchId, penaltyTakerIds: selectedTakers } }, {
      onSuccess: (result) => {
        queryClient.invalidateQueries({ queryKey: getGetCampaignQueryKey(id) });
        // Instead of a complex live animation, we'll navigate back to the campaign hub which will handle elimination/progression based on campaign status
        toast({
          title: result.playerWins ? "Shootout Won!" : "Shootout Lost",
          description: `Score: ${result.playerPenalties} - ${result.opponentPenalties}`,
          variant: result.playerWins ? "default" : "destructive"
        });
        setLocation(`/campaign/${id}`);
      },
      onError: () => {
        toast({ title: "Error", description: "Shootout simulation failed.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center">
      <div className="max-w-3xl w-full text-center space-y-8">
        <div>
          <h1 className="text-4xl md:text-6xl font-display font-bold text-white uppercase tracking-widest mb-4">Penalty Shootout</h1>
          <p className="text-xl text-primary font-light">The match is drawn. Select your first 5 penalty takers.</p>
        </div>

        <div className="flex justify-center gap-4 mb-8">
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold text-lg transition-all ${i < selectedTakers.length ? 'border-primary bg-primary text-black' : 'border-white/20 text-white/20'}`}>
              {i + 1}
            </div>
          ))}
        </div>

        <div className="glass-panel p-6 rounded-xl text-left">
          <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-wider">Select Takers from Squad</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {campaign.squad.map((sp) => {
              const isSelected = selectedTakers.includes(sp.playerId);
              const orderIndex = selectedTakers.indexOf(sp.playerId);
              return (
                <button
                  key={sp.playerId}
                  onClick={() => toggleTaker(sp.playerId)}
                  disabled={!isSelected && selectedTakers.length >= 5}
                  className={`flex items-center justify-between p-4 rounded border transition-all text-left ${isSelected ? 'border-primary bg-primary/20' : 'border-white/10 bg-black/40 hover:bg-white/5'} ${!isSelected && selectedTakers.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div>
                    <span className="text-primary font-bold w-12 inline-block">{sp.position}</span>
                    <span className="font-bold text-white">Player {sp.playerId}</span> {/* In a real app we'd fetch full player details or include name in squad data */}
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-primary text-black flex items-center justify-center text-xs font-bold">
                      {orderIndex + 1}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <Button 
          size="lg" 
          className="text-xl px-12 py-8 w-full md:w-auto bg-primary text-primary-foreground hover:bg-primary/90 font-bold tracking-wider rounded-none mt-4"
          disabled={selectedTakers.length < 5 || simulatePenalties.isPending}
          onClick={handleSimulate}
        >
          {simulatePenalties.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Crosshair className="w-6 h-6 mr-2" /> BEGIN SHOOTOUT</>}
        </Button>
      </div>
    </div>
  );
}
