import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  trend?: "up" | "down";
  color?: "primary" | "accent" | "green" | "blue" | "orange" | "red";
}

export function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  change, 
  trend = "up",
  color = "primary" 
}: StatsCardProps) {
  const getColorClasses = (color: string) => {
    switch (color) {
      case "primary":
        return {
          iconBg: "bg-primary/20",
          iconColor: "text-primary",
          shadow: "hover:shadow-primary/20",
        };
      case "accent":
        return {
          iconBg: "bg-accent/20",
          iconColor: "text-accent",
          shadow: "hover:shadow-accent/20",
        };
      case "green":
        return {
          iconBg: "bg-green-500/20",
          iconColor: "text-green-400",
          shadow: "hover:shadow-green-500/20",
        };
      case "blue":
        return {
          iconBg: "bg-blue-500/20",
          iconColor: "text-blue-400",
          shadow: "hover:shadow-blue-500/20",
        };
      case "orange":
        return {
          iconBg: "bg-orange-500/20",
          iconColor: "text-orange-400",
          shadow: "hover:shadow-orange-500/20",
        };
      case "red":
        return {
          iconBg: "bg-red-500/20",
          iconColor: "text-red-400",
          shadow: "hover:shadow-red-500/20",
        };
      default:
        return {
          iconBg: "bg-primary/20",
          iconColor: "text-primary",
          shadow: "hover:shadow-primary/20",
        };
    }
  };

  const colorClasses = getColorClasses(color);

  return (
    <Card className={`cosmic-border hover:shadow-lg ${colorClasses.shadow} transition-all`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold mt-2" data-testid={`stat-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
              {typeof value === "number" ? value.toLocaleString() : value}
            </p>
          </div>
          <div className={`w-12 h-12 ${colorClasses.iconBg} rounded-lg flex items-center justify-center`}>
            <Icon className={`${colorClasses.iconColor} h-6 w-6`} />
          </div>
        </div>
        
        {change && (
          <div className="mt-4 flex items-center text-sm">
            {trend === "up" ? (
              <TrendingUp className="h-4 w-4 mr-1 text-green-400" />
            ) : (
              <TrendingDown className="h-4 w-4 mr-1 text-green-400" />
            )}
            <span className="text-green-400">{change}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
