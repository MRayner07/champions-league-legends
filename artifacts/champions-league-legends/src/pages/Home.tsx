import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Trophy, Shield, Star, Crown, Flame, Medal } from "lucide-react";
import { useGetLeaderboard } from "@workspace/api-client-react";

export default function Home() {
  const { data: leaderboard, isLoading } = useGetLeaderboard();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4">
      <div className="max-w-5xl w-full mx-auto space-y-12">
        <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="flex justify-center mb-6">
            <Trophy className="w-24 h-24 text-primary animate-pulse-slow" />
          </div>
          <h1 className="text-6xl md:text-8xl font-display font-bold tracking-tight gold-text">
            CHAMPIONS LEAGUE<br />LEGENDS
          </h1>
          <p className="text-xl md:text-2xl text-white/70 max-w-2xl mx-auto font-light">
            Build your ultimate all-time XI. Survive the League Phase. Conquer the knockouts. Write your name in history.
          </p>
          <div className="pt-8">
            <Link href="/squad-builder">
              <Button size="lg" className="text-lg px-12 py-8 bg-primary text-primary-foreground hover:bg-primary/90 font-bold tracking-wider rounded-none shadow-[0_0_40px_-10px_rgba(212,175,55,0.5)] transition-all hover:scale-105 hover:shadow-[0_0_60px_-10px_rgba(212,175,55,0.7)]">
                START CAMPAIGN
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 pt-16">
          <div className="glass-panel p-8 rounded-xl animate-in fade-in slide-in-from-left-8 duration-1000 delay-300">
            <div className="flex items-center gap-3 mb-6">
              <Crown className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-display gold-text m-0">Hall of Fame</h2>
            </div>
            
            {isLoading ? (
              <div className="space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="h-16 bg-white/5 animate-pulse rounded" />
                ))}
              </div>
            ) : leaderboard && leaderboard.length > 0 ? (
              <div className="space-y-4">
                {leaderboard.slice(0, 5).map((entry, i) => (
                  <div key={entry.id} className="flex items-center justify-between p-4 rounded border border-white/5 bg-black/20 hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-4">
                      <span className={`font-display text-xl w-6 text-center ${i === 0 ? 'text-primary' : i === 1 ? 'text-slate-300' : i === 2 ? 'text-amber-700' : 'text-white/50'}`}>
                        {i + 1}
                      </span>
                      <span className="font-bold text-lg">{entry.managerName}</span>
                    </div>
                    <div className="flex gap-6 text-sm">
                      <div className="flex flex-col items-end">
                        <span className="text-white/50 text-xs">Titles</span>
                        <span className="font-bold text-primary">{entry.titles}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-white/50 text-xs">GD</span>
                        <span className="font-bold">+{entry.goalDifference}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <Link href="/leaderboard">
                  <Button variant="link" className="w-full text-primary hover:text-primary/80">View Full Leaderboard</Button>
                </Link>
              </div>
            ) : (
              <div className="text-center p-8 text-white/50">
                No legends yet. Be the first.
              </div>
            )}
          </div>

          <div className="glass-panel p-8 rounded-xl animate-in fade-in slide-in-from-right-8 duration-1000 delay-300">
            <div className="flex items-center gap-3 mb-6">
              <Star className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-display gold-text m-0">Legendary Feats</h2>
            </div>
            
            <div className="grid gap-4">
              <div className="p-4 rounded border border-white/5 bg-black/20 flex gap-4 items-center group hover:border-primary/50 transition-colors">
                <div className="p-3 rounded bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white group-hover:text-primary transition-colors">Invincible</h3>
                  <p className="text-sm text-white/50">Win the Champions League without a single defeat.</p>
                </div>
              </div>
              <div className="p-4 rounded border border-white/5 bg-black/20 flex gap-4 items-center group hover:border-primary/50 transition-colors">
                <div className="p-3 rounded bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white group-hover:text-primary transition-colors">Perfect Campaign</h3>
                  <p className="text-sm text-white/50">Win every single match in the League Phase.</p>
                </div>
              </div>
              <div className="p-4 rounded border border-white/5 bg-black/20 flex gap-4 items-center group hover:border-primary/50 transition-colors">
                <div className="p-3 rounded bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                  <Medal className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white group-hover:text-primary transition-colors">Iron Defense</h3>
                  <p className="text-sm text-white/50">Concede zero goals throughout the entire campaign.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
