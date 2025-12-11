import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { Heart, ArrowLeft, Users, Droplets, Check, LogOut } from "lucide-react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation, Link } from "wouter";

const volunteerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  city: z.string().min(2, "City is required"),
  emergencyContactName: z.string().min(2, "Emergency contact name is required"),
  emergencyContactPhone: z.string().min(10, "Emergency contact phone is required"),
  governmentId: z.string().min(5, "Government ID is required"),
});

const donorSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  donationType: z.enum(["blood", "liver", "kidney", "plasma"]),
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
  city: z.string().min(2, "City is required"),
  emergencyContactName: z.string().min(2, "Emergency contact name is required"),
  emergencyContactPhone: z.string().min(10, "Emergency contact phone is required"),
  governmentId: z.string().min(5, "Government ID is required"),
  selfDeclaration: z.string().min(20, "Please provide a declaration (at least 20 characters)"),
});

type VolunteerFormData = z.infer<typeof volunteerSchema>;
type DonorFormData = z.infer<typeof donorSchema>;

export default function RegisterHelper() {
  const [activeTab, setActiveTab] = useState("volunteer");
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const volunteerForm = useForm<VolunteerFormData>({
    resolver: zodResolver(volunteerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      city: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      governmentId: "",
    },
  });

  const donorForm = useForm<DonorFormData>({
    resolver: zodResolver(donorSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      donationType: "blood",
      bloodGroup: "O+",
      city: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      governmentId: "",
      selfDeclaration: "",
    },
  });

  const volunteerMutation = useMutation({
    mutationFn: async (data: VolunteerFormData) => {
      return await apiRequest("POST", "/api/volunteers", data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "You're now registered as a volunteer!" });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const donorMutation = useMutation({
    mutationFn: async (data: DonorFormData) => {
      return await apiRequest("POST", "/api/donors", data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "You're now registered as a donor!" });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const donationTypes = [
    { value: "blood", label: "Blood", description: "Donate blood to help patients" },
    { value: "plasma", label: "Plasma", description: "Plasma helps in treatments" },
    { value: "kidney", label: "Kidney", description: "Living kidney donation" },
    { value: "liver", label: "Liver", description: "Living liver donation" },
  ];

  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/role-selection">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center">
                <Heart className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-semibold text-xl">LifeLink</span>
            </div>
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

      <main className="py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center space-y-4 mb-8">
            <h1 className="text-3xl font-bold">Register as a Helper</h1>
            <p className="text-muted-foreground">
              Choose how you'd like to help others in need
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="volunteer" className="gap-2" data-testid="tab-volunteer">
                <Users className="w-4 h-4" /> Volunteer
              </TabsTrigger>
              <TabsTrigger value="donor" className="gap-2" data-testid="tab-donor">
                <Droplets className="w-4 h-4" /> Donate
              </TabsTrigger>
            </TabsList>

            <TabsContent value="volunteer">
              <Card>
                <CardHeader>
                  <CardTitle>Volunteer Registration</CardTitle>
                  <CardDescription>
                    Join our team of volunteers and help those in need with your time and skills.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...volunteerForm}>
                    <form onSubmit={volunteerForm.handleSubmit((data) => volunteerMutation.mutate(data))} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                          control={volunteerForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" {...field} data-testid="input-volunteer-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={volunteerForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="john@example.com" {...field} data-testid="input-volunteer-email" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                          control={volunteerForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl>
                                <Input placeholder="+1 234 567 8900" {...field} data-testid="input-volunteer-phone" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={volunteerForm.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City</FormLabel>
                              <FormControl>
                                <Input placeholder="New York" {...field} data-testid="input-volunteer-city" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="space-y-4">
                        <Label className="text-base font-medium">Emergency Contact</Label>
                        <div className="grid md:grid-cols-2 gap-4">
                          <FormField
                            control={volunteerForm.control}
                            name="emergencyContactName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Contact Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="Jane Doe" {...field} data-testid="input-volunteer-emergency-name" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={volunteerForm.control}
                            name="emergencyContactPhone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Contact Phone</FormLabel>
                                <FormControl>
                                  <Input placeholder="+1 234 567 8901" {...field} data-testid="input-volunteer-emergency-phone" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <FormField
                        control={volunteerForm.control}
                        name="governmentId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Government ID Number</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your ID number" {...field} data-testid="input-volunteer-gov-id" />
                            </FormControl>
                            <FormDescription>
                              This helps us verify your identity for safety purposes.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button type="submit" className="w-full" disabled={volunteerMutation.isPending} data-testid="button-submit-volunteer">
                        {volunteerMutation.isPending ? "Registering..." : "Register as Volunteer"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="donor">
              <Card>
                <CardHeader>
                  <CardTitle>Donor Registration</CardTitle>
                  <CardDescription>
                    Register as a donor and help save lives through blood, plasma, or organ donation.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...donorForm}>
                    <form onSubmit={donorForm.handleSubmit((data) => donorMutation.mutate(data))} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                          control={donorForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" {...field} data-testid="input-donor-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={donorForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="john@example.com" {...field} data-testid="input-donor-email" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                          control={donorForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl>
                                <Input placeholder="+1 234 567 8900" {...field} data-testid="input-donor-phone" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={donorForm.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City</FormLabel>
                              <FormControl>
                                <Input placeholder="New York" {...field} data-testid="input-donor-city" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={donorForm.control}
                        name="donationType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Donation Type</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="grid grid-cols-2 gap-4"
                              >
                                {donationTypes.map((type) => (
                                  <div key={type.value}>
                                    <RadioGroupItem
                                      value={type.value}
                                      id={type.value}
                                      className="peer sr-only"
                                    />
                                    <Label
                                      htmlFor={type.value}
                                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover-elevate cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                      data-testid={`radio-donation-${type.value}`}
                                    >
                                      <span className="font-medium">{type.label}</span>
                                      <span className="text-xs text-muted-foreground text-center mt-1">{type.description}</span>
                                    </Label>
                                  </div>
                                ))}
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={donorForm.control}
                        name="bloodGroup"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Blood Group</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-blood-group">
                                  <SelectValue placeholder="Select blood group" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {bloodGroups.map((group) => (
                                  <SelectItem key={group} value={group} data-testid={`option-blood-${group}`}>
                                    {group}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-4">
                        <Label className="text-base font-medium">Emergency Contact</Label>
                        <div className="grid md:grid-cols-2 gap-4">
                          <FormField
                            control={donorForm.control}
                            name="emergencyContactName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Contact Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="Jane Doe" {...field} data-testid="input-donor-emergency-name" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={donorForm.control}
                            name="emergencyContactPhone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Contact Phone</FormLabel>
                                <FormControl>
                                  <Input placeholder="+1 234 567 8901" {...field} data-testid="input-donor-emergency-phone" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <FormField
                        control={donorForm.control}
                        name="governmentId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Government ID Number</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your ID number" {...field} data-testid="input-donor-gov-id" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={donorForm.control}
                        name="selfDeclaration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Self Declaration</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="I hereby declare that I am in good health and willing to donate..."
                                className="min-h-[100px]"
                                {...field}
                                data-testid="textarea-self-declaration"
                              />
                            </FormControl>
                            <FormDescription>
                              Please confirm that you are healthy and willing to donate. Include any relevant medical information.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex items-start gap-2 p-4 rounded-md bg-muted/50">
                        <Check className="w-5 h-5 text-primary mt-0.5" />
                        <p className="text-sm text-muted-foreground">
                          By registering, you agree to be contacted when there's a matching need in your area.
                        </p>
                      </div>

                      <Button type="submit" className="w-full" disabled={donorMutation.isPending} data-testid="button-submit-donor">
                        {donorMutation.isPending ? "Registering..." : "Register as Donor"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
