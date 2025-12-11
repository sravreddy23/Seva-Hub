import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Heart, HandHeart, Users, ArrowRight, LogOut } from "lucide-react";
import { useLocation } from "wouter";

interface RoleSelectionProps {
  userName?: string;
}

export default function RoleSelection({ userName }: RoleSelectionProps) {
  const [, setLocation] = useLocation();

  const roles = [
    {
      id: "helper",
      title: "Volunteer / Donate",
      description: "Help others by volunteering your time or donating blood, organs, or plasma to save lives.",
      icon: HandHeart,
      color: "bg-green-500/10",
      iconColor: "text-green-600 dark:text-green-400",
      path: "/register/helper",
    },
    {
      id: "needy",
      title: "I Need Help",
      description: "Find volunteers or donors near you. Submit a request and get matched with helpers.",
      icon: Heart,
      color: "bg-rose-500/10",
      iconColor: "text-rose-600 dark:text-rose-400",
      path: "/register/needy",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center">
              <Heart className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-semibold text-xl">LifeLink</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" asChild data-testid="button-logout">
              <a href="/api/logout" className="gap-2">
                <LogOut className="w-4 h-4" />
                Sign Out
              </a>
            </Button>
          </div>
        </div>
      </header>

      <main className="py-16 md:py-24">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center space-y-4 mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-sm font-medium">
              <Users className="w-4 h-4 text-primary" />
              <span>Welcome{userName ? `, ${userName}` : ""}!</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">How Would You Like to Participate?</h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Choose your role to get started. You can always update this later from your dashboard.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {roles.map((role) => (
              <Card
                key={role.id}
                className="hover-elevate cursor-pointer group"
                onClick={() => setLocation(role.path)}
                data-testid={`card-role-${role.id}`}
              >
                <CardContent className="p-8 space-y-6">
                  <div className={`w-16 h-16 rounded-xl ${role.color} flex items-center justify-center`}>
                    <role.icon className={`w-8 h-8 ${role.iconColor}`} />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                      {role.title}
                      <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </h2>
                    <p className="text-muted-foreground">{role.description}</p>
                  </div>
                  <Button className="w-full" data-testid={`button-select-${role.id}`}>
                    Continue as {role.title.split(" ")[0]}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <p className="text-center text-sm text-muted-foreground mt-8">
            Need help deciding? Contact our support team for guidance.
          </p>
        </div>
      </main>
    </div>
  );
}
