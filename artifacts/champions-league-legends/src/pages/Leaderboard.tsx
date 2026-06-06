import { Link } from "wouter";
import { useGetLeaderboard } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Trophy, Home, Medal, Shield } from "lucide-react";

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = useGetLeaderboard();

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
        
        <header className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-white/10 pb-8">
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-display font-bold gold-text uppercase tracking-tight flex items-center justify-center md:justify-start gap-4">
              <Trophy className="w-10 h-10" /> Global Leaderboard
            </h1>
            <p className="text-white/50 mt-2 tracking-wide uppercase text-sm">The Greatest Managers in History</p>
          </div>
          <Link href="/">
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-none tracking-widest font-bold">
              <Home className="w-4 h-4 mr-2" /> HOME
            </Button>
          </Link>
        </header>

        <div className="glass-panel rounded-xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black/50 border-b border-white/10 text-white/50 uppercase tracking-wider text-xs font-bold">
                  <th className="p-4 w-16 text-center">Rank</th>
                  <th className="p-4">Manager</th>
                  <th className="p-4 text-center">Titles</th>
                  <th className="p-4 text-center">Invincible Titles</th>
                  <th className="p-4 text-center">Goals For</th>
                  <th className="p-4 text-center">Goals Against</th>
                  <th className="p-4 text-center text-primary">Goal Diff</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/5">
                      <td colSpan={7} className="p-4">
                        <div className="h-6 bg-white/5 animate-pulse rounded w-full"></div>
                      </td>
                    </tr>
                  ))
                ) : leaderboard && leaderboard.length > 0 ? (
                  leaderboard.map((entry, index) => (
                    <tr 
                      key={entry.id} 
                      className="border-b border-white/5 hover:bg-white/5 transition-colors group"
                    >
                      <td className="p-4 text-center">
                        <span className={`font-display text-xl ${index === 0 ? 'text-primary drop-shadow-[0_0_8px_rgba(212,175,55,0.8)]' : index === 1 ? 'text-slate-300' : index === 2 ? 'text-amber-700' : 'text-white/50'}`}>
                          {index + 1}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-white text-lg">
                        {entry.managerName}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Trophy className="w-4 h-4 text-primary/50" />
                          <span className="font-bold text-xl">{entry.titles}</span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {entry.unbeatenTitles > 0 ? (
                            <Shield className="w-4 h-4 text-blue-400" />
                          ) : (
                            <span className="w-4 h-4 inline-block" />
                          )}
                          <span className={entry.unbeatenTitles > 0 ? "font-bold text-blue-400" : "text-white/20"}>
                            {entry.unbeatenTitles}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-center text-white/70">{entry.goalsFor}</td>
                      <td className="p-4 text-center text-white/70">{entry.goalsAgainst}</td>
                      <td className="p-4 text-center font-bold text-primary text-lg">+{entry.goalDifference}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-white/50 uppercase tracking-widest">
                      No legends recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
