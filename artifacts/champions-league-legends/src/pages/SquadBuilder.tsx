import { useState, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { useListPlayers, useCreateCampaign } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search, Trophy, Shield, Zap, Target } from "lucide-react";
import type { Player } from "@workspace/api-client-react";

type Position = 'GK' | 'LB' | 'CB1' | 'CB2' | 'RB' | 'CDM' | 'CM1' | 'CM2' | 'LW' | 'ST' | 'RW';

const POSITIONS = [
  { id: 'GK', x: '50%', y: '90%', role: 'GK' },
  { id: 'LB', x: '20%', y: '75%', role: 'LB' },
  { id: 'CB1', x: '40%', y: '80%', role: 'CB' },
  { id: 'CB2', x: '60%', y: '80%', role: 'CB' },
  { id: 'RB', x: '80%', y: '75%', role: 'RB' },
  { id: 'CDM', x: '50%', y: '65%', role: 'CDM' },
  { id: 'CM1', x: '30%', y: '50%', role: 'CM' },
  { id: 'CM2', x: '70%', y: '50%', role: 'CM' },
  { id: 'LW', x: '20%', y: '25%', role: 'LW' },
  { id: 'ST', x: '50%', y: '20%', role: 'ST' },
  { id: 'RW', x: '80%', y: '25%', role: 'RW' },
];

export default function SquadBuilder() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [managerName, setManagerName] = useState("");
  const [squad, setSquad] = useState<Partial<Record<Position, Player>>>({});
  const [selectedSlot, setSelectedSlot] = useState<Position | null>(null);
  const [search, setSearch] = useState("");

  const { data: players, isLoading: isLoadingPlayers } = useListPlayers();
  const createCampaign = useCreateCampaign();

  const filledPositions = Object.keys(squad).length;
  const isComplete = filledPositions === 11 && managerName.trim().length > 0;

  const stats = useMemo(() => {
    let attack = 0, midfield = 0, defence = 0;
    let attackCount = 0, midfieldCount = 0, defenceCount = 0;

    Object.entries(squad).forEach(([pos, player]) => {
      if (!player) return;
      if (['LW', 'ST', 'RW'].includes(pos)) { attack += player.overall; attackCount++; }
      if (['CDM', 'CM1', 'CM2'].includes(pos)) { midfield += player.overall; midfieldCount++; }
      if (['GK', 'LB', 'CB1', 'CB2', 'RB'].includes(pos)) { defence += player.overall; defenceCount++; }
    });

    const avgAttack = attackCount > 0 ? attack / attackCount : 0;
    const avgMidfield = midfieldCount > 0 ? midfield / midfieldCount : 0;
    const avgDefence = defenceCount > 0 ? defence / defenceCount : 0;

    const teamStrength = Math.round((avgAttack * 0.4) + (avgMidfield * 0.3) + (avgDefence * 0.3));

    // Basic chemistry calculation for display
    let chemistry = 0;
    const clubs = new Map<string, number>();
    Object.values(squad).forEach(p => {
      if (p) clubs.set(p.club, (clubs.get(p.club) || 0) + 1);
    });
    
    let maxClubLink = 0;
    clubs.forEach(count => { if (count > maxClubLink) maxClubLink = count; });
    if (maxClubLink >= 2) chemistry += 5;
    if (maxClubLink >= 3) chemistry += 5;
    
    return {
      strength: teamStrength,
      chemistry: Math.min(20, chemistry),
      total: teamStrength + Math.min(20, chemistry)
    };
  }, [squad]);

  const handleSelectPlayer = (player: Player) => {
    if (selectedSlot) {
      setSquad(prev => ({ ...prev, [selectedSlot]: player }));
      setSelectedSlot(null);
      setSearch("");
    }
  };

  const handleStart = () => {
    if (!isComplete) return;

    const formattedSquad = Object.entries(squad).map(([pos, player]) => ({
      position: pos.replace(/[0-9]/g, ''),
      playerId: player!.id
    }));

    createCampaign.mutate(
      { data: { managerName, squad: formattedSquad } },
      {
        onSuccess: (data) => {
          localStorage.setItem('activeCampaign', data.id.toString());
          toast({ title: "Campaign Created", description: "Your legendary journey begins." });
          setLocation(`/campaign/${data.id}`);
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Failed to create campaign." });
        }
      }
    );
  };

  return (
    <div className="min-h-screen pt-12 pb-24 px-4 container mx-auto">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Pitch Area */}
        <div className="flex-1 relative aspect-[2/3] lg:aspect-[3/4] max-w-2xl mx-auto w-full bg-gradient-to-b from-green-900 to-green-950 border-4 border-white/20 rounded-lg overflow-hidden shadow-2xl">
          {/* Pitch Lines */}
          <div className="absolute inset-0 opacity-30 pointer-events-none">
            <div className="absolute top-1/2 w-full h-[2px] bg-white -translate-y-1/2" />
            <div className="absolute top-1/2 left-1/2 w-32 h-32 border-2 border-white rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute top-0 left-1/2 w-48 h-32 border-2 border-white -translate-x-1/2" />
            <div className="absolute bottom-0 left-1/2 w-48 h-32 border-2 border-white -translate-x-1/2" />
          </div>

          {/* Player Slots */}
          {POSITIONS.map(pos => (
            <div
              key={pos.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 cursor-pointer group"
              style={{ left: pos.x, top: pos.y }}
              onClick={() => setSelectedSlot(pos.id as Position)}
            >
              {squad[pos.id as Position] ? (
                <div className="w-16 h-20 bg-black/80 border border-primary/50 rounded flex flex-col items-center justify-center p-1 relative overflow-hidden group-hover:border-primary transition-colors">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 to-primary/20" />
                  <span className="text-primary font-bold text-lg">{squad[pos.id as Position]?.overall}</span>
                  <span className="text-[10px] text-white/80 font-medium truncate w-full text-center">
                    {squad[pos.id as Position]?.name.split(' ').pop()}
                  </span>
                  <span className="text-[8px] text-primary/70">{squad[pos.id as Position]?.club.substring(0, 3).toUpperCase()}</span>
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-white/30 bg-black/20 flex items-center justify-center group-hover:border-primary/50 group-hover:bg-primary/10 transition-all backdrop-blur-sm">
                  <span className="text-white/50 text-xs font-bold">{pos.role}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-xl">
            <h2 className="text-xl font-display mb-4">Manager Profile</h2>
            <Input 
              placeholder="Enter Manager Name" 
              value={managerName} 
              onChange={e => setManagerName(e.target.value)}
              className="bg-black/50 border-white/10 text-white placeholder:text-white/30"
            />
          </div>

          <div className="glass-panel p-6 rounded-xl">
            <h2 className="text-xl font-display mb-6">Team Rating</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-white/70 flex items-center gap-2"><Target className="w-4 h-4 text-red-400" /> Strength</span>
                <span className="text-2xl font-bold text-white">{stats.strength || '-'}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-white/70 flex items-center gap-2"><Zap className="w-4 h-4 text-blue-400" /> Chemistry</span>
                <span className="text-2xl font-bold text-blue-400">+{stats.chemistry}</span>
              </div>

              <div className="pt-4 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold">Final Rating</span>
                  <span className="text-3xl gold-text">{stats.total || '-'}</span>
                </div>
              </div>
            </div>

            <Button 
              className="w-full mt-6 bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
              size="lg"
              disabled={!isComplete || createCampaign.isPending}
              onClick={handleStart}
            >
              {createCampaign.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'START CAMPAIGN'}
            </Button>
            {!isComplete && (
              <p className="text-xs text-center text-white/50 mt-2">
                Fill all positions and enter manager name
              </p>
            )}
          </div>
        </div>
      </div>

      <Dialog open={!!selectedSlot} onOpenChange={(open) => !open && setSelectedSlot(null)}>
        <DialogContent className="bg-background/95 backdrop-blur-xl border-white/10 text-white max-w-3xl h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display flex items-center gap-2">
              Select <span className="text-primary">{selectedSlot?.replace(/[0-9]/g, '')}</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
            <Input 
              placeholder="Search by name, club, or nationality..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-black/50 border-white/10 text-white"
            />
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-2">
            {isLoadingPlayers ? (
              <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : players?.filter(p => {
              const role = selectedSlot?.replace(/[0-9]/g, '');
              const matchesRole = p.position === role;
              const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                                   p.club.toLowerCase().includes(search.toLowerCase());
              return matchesRole && matchesSearch;
            }).map(player => (
              <div 
                key={player.id} 
                className="flex items-center gap-4 p-3 rounded-lg border border-white/5 bg-black/20 hover:bg-white/5 hover:border-primary/30 cursor-pointer transition-all"
                onClick={() => handleSelectPlayer(player)}
              >
                <div className="w-12 h-12 rounded bg-black flex items-center justify-center border border-primary/50">
                  <span className="text-xl font-bold text-primary">{player.overall}</span>
                </div>
                <div className="flex-1">
                  <div className="font-bold text-lg">{player.name}</div>
                  <div className="text-sm text-white/50">{player.club} • {player.season} • {player.nationality}</div>
                </div>
                <div className="hidden md:flex gap-4 text-xs text-white/40">
                  <div className="flex flex-col items-center"><span>PAC</span><span className="text-white">{player.pace}</span></div>
                  <div className="flex flex-col items-center"><span>SHO</span><span className="text-white">{player.shooting}</span></div>
                  <div className="flex flex-col items-center"><span>PAS</span><span className="text-white">{player.passing}</span></div>
                  <div className="flex flex-col items-center"><span>DRI</span><span className="text-white">{player.dribbling}</span></div>
                  <div className="flex flex-col items-center"><span>DEF</span><span className="text-white">{player.defending}</span></div>
                  <div className="flex flex-col items-center"><span>PHY</span><span className="text-white">{player.physical}</span></div>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
