import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import HomePage from "@/pages/HomePage";
import Stage1Page from "@/pages/Stage1Page";
import Stage2Page from "@/pages/Stage2Page";
import Stage3Page from "@/pages/Stage3Page";
import NotFound from "@/pages/not-found";
import PipelineProvider from "./context/PipelineContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/stage1" component={Stage1Page} />
      <Route path="/stage2" component={Stage2Page} />
      <Route path="/stage3" component={Stage3Page} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PipelineProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </PipelineProvider>
    </QueryClientProvider>
  );
}

export default App;
