import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import { Bot } from "lucide-react";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import BotManagement from "@/pages/bot-management";
import BotTraining from "@/pages/bot-training";
import Integration from "@/pages/integration";
import TestArea from "@/pages/test-area";
import Statistics from "@/pages/statistics";
import Settings from "@/pages/settings";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/bots" component={BotManagement} />
      <Route path="/training" component={BotTraining} />
      <Route path="/integration" component={Integration} />
      <Route path="/test" component={TestArea} />
      <Route path="/statistics" component={Statistics} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedApp() {
  const { isAuthenticated, isLoading } = useAuth();

  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  if (isLoading) {
    return (
      <div className="min-h-screen star-field flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center animate-pulse-glow mx-auto mb-4">
            <Bot className="text-white h-8 w-8" />
          </div>
          <div className="text-lg text-foreground">Yükleniyor...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen star-field">
        <Router />
      </div>
    );
  }

  return (
    <div className="min-h-screen star-field">
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1">
            <header className="flex items-center justify-between p-4 border-b border-border bg-card/50 backdrop-blur-sm">
              <SidebarTrigger data-testid="button-sidebar-toggle" className="text-foreground hover:text-primary" />
              <ThemeToggle />
            </header>
            <main className="flex-1 overflow-hidden">
              <Switch>
                <Route path="/" component={Dashboard} />
                <Route path="/bots" component={BotManagement} />
                <Route path="/training" component={BotTraining} />
                <Route path="/integration" component={Integration} />
                <Route path="/test" component={TestArea} />
                <Route path="/statistics" component={Statistics} />
                <Route path="/settings" component={Settings} />
                <Route component={NotFound} />
              </Switch>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthenticatedApp />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
