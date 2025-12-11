import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeToggle } from "@/components/theme-toggle";
import { Heart, ArrowLeft, Users, Droplets, AlertCircle, LogOut } from "lucide-react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation, Link } from "wouter";
import { Alert, AlertDescription } from "@/components/ui/alert";

const needySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : Number(val)),
    z.number({ required_error: "Age is required" }).min(1, "Age must be at least 1").max(120, "Invalid age")
  ),
  purpose: z.enum(["volunteer", "donor"]),
  requirementType: z.enum(["blood", "liver", "kidney", "plasma"]).optional(),
  location: z.string().min(2, "Location is required"),
  contactName: z.string().min(2, "Contact name is required"),
  contactPhone: z.string().min(10, "Contact phone is required"),
  reason: z.string().optional(),
}).refine(
  (data) => {
    if (data.purpose === "donor" && !data.requirementType) {
      return false;
    }
    return true;
  },
  {
    message: "Requirement type is required when seeking a donor",
    path: ["requirementType"],
  }
);

type NeedyFormData = z.infer<typeof needySchema>;

export default function RegisterNeedy() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<NeedyFormData>({
    resolver: zodResolver(needySchema),
    defaultValues: {
      name: "",
      age: undefined as unknown as number,
      purpose: "volunteer",
      requirementType: undefined,
      location: "",
      contactName: "",
      contactPhone: "",
      reason: "",
    },
  });

  const purpose = form.watch("purpose");

  const mutation = useMutation({
    mutationFn: async (data: NeedyFormData) => {
      return await apiRequest("POST", "/api/needy-requests", data);
    },
    onSuccess: () => {
      toast({ 
        title: "Request Submitted", 
        description: "We're finding matching helpers for you. You'll receive alerts soon!" 
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const donationTypes = [
    { value: "blood", label: "Blood", icon: Droplets },
    { value: "plasma", label: "Plasma", icon: Droplets },
    { value: "kidney", label: "Kidney", icon: Heart },
    { value: "liver", label: "Liver", icon: Heart },
  ];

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
            <h1 className="text-3xl font-bold">Request Assistance</h1>
            <p className="text-muted-foreground">
              Tell us what kind of help you need, and we'll connect you with the right people.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Help Request Form</CardTitle>
              <CardDescription>
                Fill in the details below and we'll find matching volunteers or donors in your area.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Patient/Recipient Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter name" {...field} data-testid="input-needy-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="age"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Age</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Enter age"
                              name={field.name}
                              ref={field.ref}
                              onBlur={field.onBlur}
                              value={field.value ?? ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                field.onChange(val === "" ? undefined : parseInt(val, 10));
                              }}
                              data-testid="input-needy-age"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="purpose"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>What kind of help do you need?</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-2 gap-4"
                          >
                            <div>
                              <RadioGroupItem
                                value="volunteer"
                                id="purpose-volunteer"
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor="purpose-volunteer"
                                className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-6 hover-elevate cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                data-testid="radio-purpose-volunteer"
                              >
                                <Users className="w-8 h-8 mb-2 text-primary" />
                                <span className="font-medium">Volunteer Support</span>
                                <span className="text-xs text-muted-foreground text-center mt-1">
                                  Need help with care or support
                                </span>
                              </Label>
                            </div>
                            <div>
                              <RadioGroupItem
                                value="donor"
                                id="purpose-donor"
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor="purpose-donor"
                                className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-6 hover-elevate cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                data-testid="radio-purpose-donor"
                              >
                                <Droplets className="w-8 h-8 mb-2 text-primary" />
                                <span className="font-medium">Donor Needed</span>
                                <span className="text-xs text-muted-foreground text-center mt-1">
                                  Need blood, plasma, or organ
                                </span>
                              </Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {purpose === "donor" && (
                    <FormField
                      control={form.control}
                      name="requirementType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>What type of donation is required?</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-requirement-type">
                                <SelectValue placeholder="Select donation type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {donationTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value} data-testid={`option-type-${type.value}`}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location / City</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter location where help is needed" {...field} data-testid="input-needy-location" />
                        </FormControl>
                        <FormDescription>
                          We'll search for helpers in and around this location.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4">
                    <Label className="text-base font-medium">Point of Contact</Label>
                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="contactName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Contact person name" {...field} data-testid="input-needy-contact-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="contactPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Phone</FormLabel>
                            <FormControl>
                              <Input placeholder="+1 234 567 8900" {...field} data-testid="input-needy-contact-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="reason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {purpose === "volunteer" ? "Why do you need volunteer support?" : "Additional Details (Optional)"}
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder={
                              purpose === "volunteer"
                                ? "Please describe why you need volunteer support..."
                                : "Any additional information about the requirement..."
                            }
                            className="min-h-[100px]"
                            {...field}
                            data-testid="textarea-needy-reason"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Once you submit this request, we'll automatically notify matching {purpose === "volunteer" ? "volunteers" : "donors"} in your area.
                      You'll receive updates on your dashboard.
                    </AlertDescription>
                  </Alert>

                  <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-submit-request">
                    {mutation.isPending ? "Submitting..." : "Submit Request"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
