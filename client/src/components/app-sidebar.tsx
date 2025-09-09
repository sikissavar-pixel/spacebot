import { Bot, BarChart3, Brain, Code, FlaskConical, TrendingUp, Settings, Crown } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const items = [
  {
    title: "Dashboard",
    url: "/",
    icon: BarChart3,
  },
  {
    title: "Bot Yönetimi",
    url: "/bots",
    icon: Bot,
  },
  {
    title: "Bot Eğitimi",
    url: "/training",
    icon: Brain,
  },
  {
    title: "Entegrasyon",
    url: "/integration",
    icon: Code,
  },
  {
    title: "Test Alanı",
    url: "/test",
    icon: FlaskConical,
  },
  {
    title: "İstatistikler",
    url: "/statistics",
    icon: TrendingUp,
  },
  {
    title: "Ayarlar",
    url: "/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar className="cosmic-border">
      <SidebarContent className="bg-sidebar/50 backdrop-blur-sm">
        <div className="p-6">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center animate-pulse-glow">
              <Bot className="text-white h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                SpaceBot AI
              </h1>
              <p className="text-xs text-muted-foreground">Uzay Çağı Chatbot</p>
            </div>
          </div>

          {/* Navigation Menu */}
          <SidebarGroup>
            <SidebarGroupLabel>Yönetim Paneli</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      className={
                        location === item.url 
                          ? "bg-primary/10 text-primary border border-primary/20" 
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                      }
                      data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <Link href={item.url} className="flex items-center space-x-3">
                        <item.icon className="h-5 w-5" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Subscription Status */}
          <div className="mt-8 p-4 bg-gradient-to-r from-accent/20 to-primary/20 rounded-lg border border-accent/30 cosmic-border">
            <div className="flex items-center space-x-2 mb-2">
              <Crown className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium">Pro Plan</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">Sınırsız bot kullanımı</p>
            <Button 
              size="sm" 
              className="w-full text-xs bg-accent hover:bg-accent/90"
              data-testid="button-upgrade-plan"
            >
              Planı Yükselt
            </Button>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
