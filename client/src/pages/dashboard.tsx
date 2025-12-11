import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Heart,
  LogOut,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Mail,
  Users,
  Droplets,
  AlertTriangle,
  Activity,
  Plus,
  Eye,
  Check,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Volunteer, Donor, NeedyRequest, Alert, Event } from "@shared/schema";

function StatCard({ title, value, icon: Icon, trend, color }: {
  title: string;
  value: string | number;
  icon: any;
  trend?: string;
  color?: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {trend && <p className="text-xs text-muted-foreground">{trend}</p>}
          </div>
          <div className={`w-12 h-12 rounded-md flex items-center justify-center ${color || "bg-primary/10"}`}>
            <Icon className={`w-6 h-6 ${color ? "text-white" : "text-primary"}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AlertCard({ alert, onRespond }: { alert: Alert; onRespond: (id: string, response: string) => void }) {
  const isUrgent = new Date(alert.createdAt!).getTime() > Date.now() - 24 * 60 * 60 * 1000;

  return (
    <Card className={isUrgent ? "border-destructive/50" : ""}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              {isUrgent && <Badge variant="destructive" className="text-xs">Urgent</Badge>}
              <Badge variant="secondary" className="text-xs capitalize">{alert.recipientType}</Badge>
              <span className="text-xs text-muted-foreground">
                {new Date(alert.createdAt!).toLocaleDateString()}
              </span>
            </div>
            <p className="text-sm">{alert.message}</p>
          </div>
          {alert.status === "sent" && (
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => onRespond(alert.id, "accepted")}
                data-testid={`button-accept-alert-${alert.id}`}
              >
                <Check className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onRespond(alert.id, "declined")}
                data-testid={`button-decline-alert-${alert.id}`}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
          {alert.status === "responded" && (
            <Badge variant={alert.response === "accepted" ? "default" : "secondary"}>
              {alert.response === "accepted" ? "Accepted" : "Declined"}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function EventCard({ event }: { event: Event & { request?: NeedyRequest } }) {
  const statusColors: Record<string, string> = {
    scheduled: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    in_progress: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    completed: "bg-green-500/10 text-green-600 dark:text-green-400",
    cancelled: "bg-red-500/10 text-red-600 dark:text-red-400",
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-medium">{event.request?.name || "Event"}</p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-3 h-3" />
              <span>{event.request?.location || "N/A"}</span>
            </div>
            {event.scheduledDate && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span>{new Date(event.scheduledDate).toLocaleDateString()}</span>
              </div>
            )}
          </div>
          <Badge className={statusColors[event.status || "scheduled"]}>
            {event.status?.replace("_", " ")}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function RequestCard({ request }: { request: NeedyRequest }) {
  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    matched: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    in_progress: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    completed: "bg-green-500/10 text-green-600 dark:text-green-400",
    cancelled: "bg-red-500/10 text-red-600 dark:text-red-400",
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-medium">{request.name}</p>
            <p className="text-sm text-muted-foreground capitalize">{request.purpose} Needed</p>
          </div>
          <Badge className={statusColors[request.status || "pending"]}>
            {request.status?.replace("_", " ")}
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {request.location}
          </div>
          {request.requirementType && (
            <div className="flex items-center gap-1">
              <Droplets className="w-3 h-3" />
              {request.requirementType}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Users className="w-3 h-3" />
          {request.matchedCount || 0} matches found
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ icon: Icon, title, description, action }: {
  icon: any;
  title: string;
  description: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
        <Icon className="w-8 h-8 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground max-w-xs">{description}</p>
      </div>
      {action && (
        <Button asChild data-testid="button-empty-action">
          <Link href={action.href}>{action.label}</Link>
        </Button>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: dashboardData, isLoading: dataLoading } = useQuery({
    queryKey: ["/api/dashboard"],
    enabled: isAuthenticated,
  });

  const respondMutation = useMutation({
    mutationFn: async ({ alertId, response }: { alertId: string; response: string }) => {
      return await apiRequest("POST", `/api/alerts/${alertId}/respond`, { response });
    },
    onSuccess: () => {
      toast({ title: "Response recorded", description: "Thank you for your response!" });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Skeleton className="w-10 h-10 rounded-md" />
              <Skeleton className="w-24 h-6" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="w-9 h-9 rounded-md" />
              <Skeleton className="w-9 h-9 rounded-full" />
            </div>
          </div>
        </header>
        <main className="py-8">
          <div className="max-w-7xl mx-auto px-4 space-y-8">
            <div className="grid md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-24 rounded-lg" />
              ))}
            </div>
            <Skeleton className="h-96 rounded-lg" />
          </div>
        </main>
      </div>
    );
  }

  const data = dashboardData as {
    role: string;
    volunteer?: Volunteer;
    donor?: Donor;
    requests?: NeedyRequest[];
    alerts: Alert[];
    events: (Event & { request?: NeedyRequest })[];
    stats: {
      completed: number;
      upcoming: number;
      alertsReceived: number;
      pending: number;
    };
  };

  const userRole = data?.role || "new";
  const isHelper = userRole === "volunteer" || userRole === "donor";
  const isNeedy = userRole === "needy";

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
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{user?.firstName || "User"}</p>
                <p className="text-xs text-muted-foreground capitalize">{userRole}</p>
              </div>
              <Avatar data-testid="avatar-user">
                <AvatarImage src={user?.profileImageUrl} />
                <AvatarFallback>
                  {(user?.firstName?.[0] || "U").toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
            <Button variant="ghost" size="icon" asChild data-testid="button-logout">
              <a href="/api/logout">
                <LogOut className="w-5 h-5" />
              </a>
            </Button>
          </div>
        </div>
      </header>

      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Welcome back, {user?.firstName || "there"}!</h1>
              <p className="text-muted-foreground">Here's what's happening with your account.</p>
            </div>
            {isNeedy && (
              <Button asChild data-testid="button-new-request">
                <Link href="/register/needy">
                  <Plus className="w-4 h-4 mr-2" />
                  New Request
                </Link>
              </Button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title={isHelper ? "Completed" : "Requests Made"}
              value={data?.stats?.completed || 0}
              icon={CheckCircle2}
              color="bg-green-500"
            />
            <StatCard
              title={isHelper ? "Upcoming Events" : "Pending Requests"}
              value={data?.stats?.upcoming || data?.stats?.pending || 0}
              icon={Calendar}
              color="bg-blue-500"
            />
            <StatCard
              title="Alerts Received"
              value={data?.stats?.alertsReceived || 0}
              icon={Bell}
              color="bg-yellow-500"
            />
            <StatCard
              title={isHelper ? "Response Rate" : "Match Rate"}
              value={data?.stats?.completed ? "100%" : "N/A"}
              icon={Activity}
              color="bg-purple-500"
            />
          </div>

          <Tabs defaultValue="alerts" className="space-y-6">
            <TabsList>
              <TabsTrigger value="alerts" className="gap-2" data-testid="tab-alerts">
                <Bell className="w-4 h-4" /> Alerts
              </TabsTrigger>
              <TabsTrigger value="events" className="gap-2" data-testid="tab-events">
                <Calendar className="w-4 h-4" /> {isHelper ? "Events" : "Requests"}
              </TabsTrigger>
              <TabsTrigger value="profile" className="gap-2" data-testid="tab-profile">
                <Users className="w-4 h-4" /> Profile
              </TabsTrigger>
            </TabsList>

            <TabsContent value="alerts">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Recent Alerts
                  </CardTitle>
                  <CardDescription>
                    {isHelper
                      ? "Help requests matching your profile"
                      : "Updates on your requests"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {data?.alerts && data.alerts.length > 0 ? (
                        data.alerts.map((alert) => (
                          <AlertCard
                            key={alert.id}
                            alert={alert}
                            onRespond={(id, response) =>
                              respondMutation.mutate({ alertId: id, response })
                            }
                          />
                        ))
                      ) : (
                        <EmptyState
                          icon={Bell}
                          title="No alerts yet"
                          description={
                            isHelper
                              ? "You'll receive alerts when there's a matching need in your area."
                              : "You'll receive updates when helpers respond to your requests."
                          }
                        />
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="events">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    {isHelper ? "Your Events" : "Your Requests"}
                  </CardTitle>
                  <CardDescription>
                    {isHelper
                      ? "Track your volunteer or donation activities"
                      : "Status of your help requests"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {isHelper ? (
                        data?.events && data.events.length > 0 ? (
                          data.events.map((event) => (
                            <EventCard key={event.id} event={event} />
                          ))
                        ) : (
                          <EmptyState
                            icon={Calendar}
                            title="No events yet"
                            description="When you respond to alerts, your events will appear here."
                          />
                        )
                      ) : data?.requests && data.requests.length > 0 ? (
                        data.requests.map((request) => (
                          <RequestCard key={request.id} request={request} />
                        ))
                      ) : (
                        <EmptyState
                          icon={Heart}
                          title="No requests yet"
                          description="Submit a request to find volunteers or donors in your area."
                          action={{ label: "Submit Request", href: "/register/needy" }}
                        />
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Your Profile
                  </CardTitle>
                  <CardDescription>
                    Your registered information
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {data?.volunteer ? (
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-16 h-16">
                          <AvatarFallback className="text-xl">
                            {data.volunteer.name[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-xl font-semibold">{data.volunteer.name}</p>
                          <Badge>Volunteer</Badge>
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Email</p>
                          <p className="flex items-center gap-2">
                            <Mail className="w-4 h-4" /> {data.volunteer.email}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Phone</p>
                          <p className="flex items-center gap-2">
                            <Phone className="w-4 h-4" /> {data.volunteer.phone}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">City</p>
                          <p className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" /> {data.volunteer.city}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Status</p>
                          <Badge variant={data.volunteer.isAvailable ? "default" : "secondary"}>
                            {data.volunteer.isAvailable ? "Available" : "Unavailable"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ) : data?.donor ? (
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-16 h-16">
                          <AvatarFallback className="text-xl">
                            {data.donor.name[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-xl font-semibold">{data.donor.name}</p>
                          <div className="flex gap-2 mt-1">
                            <Badge>Donor</Badge>
                            <Badge variant="outline">{data.donor.bloodGroup}</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Email</p>
                          <p className="flex items-center gap-2">
                            <Mail className="w-4 h-4" /> {data.donor.email}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Phone</p>
                          <p className="flex items-center gap-2">
                            <Phone className="w-4 h-4" /> {data.donor.phone}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">City</p>
                          <p className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" /> {data.donor.city}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Donation Type</p>
                          <p className="flex items-center gap-2 capitalize">
                            <Droplets className="w-4 h-4" /> {data.donor.donationType}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Status</p>
                          <Badge variant={data.donor.isAvailable ? "default" : "secondary"}>
                            {data.donor.isAvailable ? "Available" : "Unavailable"}
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Donations Completed</p>
                          <p className="font-semibold">{data.donor.donationsCompleted || 0}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      icon={Users}
                      title="No profile registered"
                      description="Complete your registration to start helping others."
                      action={{ label: "Register Now", href: "/role-selection" }}
                    />
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
