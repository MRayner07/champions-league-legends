import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Home from "@/pages/Home";
import SquadBuilder from "@/pages/SquadBuilder";
import CampaignHub from "@/pages/CampaignHub";
import MatchResult from "@/pages/MatchResult";
import PenaltyShootout from "@/pages/PenaltyShootout";
import Trophy from "@/pages/Trophy";
import Eliminated from "@/pages/Eliminated";
import Leaderboard from "@/pages/Leaderboard";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/squad-builder" component={SquadBuilder} />
      <Route path="/campaign/:id" component={CampaignHub} />
      <Route path="/campaign/:id/match/:matchId" component={MatchResult} />
      <Route path="/campaign/:id/penalties/:matchId" component={PenaltyShootout} />
      <Route path="/campaign/:id/trophy" component={Trophy} />
      <Route path="/campaign/:id/eliminated" component={Eliminated} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
