import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Heart, Users, HandHeart, Shield, ArrowRight, Droplets, Activity, Stethoscope } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Landing() {
  const { isLoading } = useAuth();

  const stats = [
    { number: "10,000+", label: "Lives Saved", icon: Heart },
    { number: "5,000+", label: "Active Volunteers", icon: Users },
    { number: "8,500+", label: "Successful Matches", icon: HandHeart },
    { number: "150+", label: "Cities Covered", icon: Shield },
  ];

  const howItWorks = [
    {
      step: "01",
      title: "Register & Verify",
      description: "Create your account and verify your identity to join our trusted community.",
      icon: Shield,
    },
    {
      step: "02",
      title: "Choose Your Role",
      description: "Decide how you want to contribute - as a volunteer, donor, or seek help.",
      icon: Users,
    },
    {
      step: "03",
      title: "Get Matched",
      description: "Our intelligent system connects those in need with matching helpers nearby.",
      icon: Activity,
    },
    {
      step: "04",
      title: "Save Lives",
      description: "Complete your mission and make a real difference in someone's life.",
      icon: Heart,
    },
  ];

  const donationTypes = [
    { type: "Blood", icon: Droplets, description: "Help patients in surgeries and emergencies" },
    { type: "Plasma", icon: Activity, description: "Support those recovering from illness" },
    { type: "Kidney", icon: Stethoscope, description: "Give the gift of life to those waiting" },
    { type: "Liver", icon: Heart, description: "Provide hope for critical patients" },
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
            <Button asChild data-testid="button-login">
              <a href="/api/login">Sign In</a>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="relative py-24 md:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
          <div className="max-w-7xl mx-auto px-4 relative">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-sm font-medium">
                  <Heart className="w-4 h-4 text-primary" />
                  <span>Every Drop Counts, Every Life Matters</span>
                </div>
                <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                  Be Someone's
                  <span className="text-primary block">Lifeline Today</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
                  Join our community of heroes. Whether you want to donate blood, volunteer your time, 
                  or find critical help when needed - we connect people who save lives.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button size="lg" asChild data-testid="button-get-started">
                    <a href="/api/login" className="gap-2">
                      Get Started <ArrowRight className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button size="lg" variant="outline" asChild data-testid="button-learn-more">
                    <a href="#how-it-works">Learn More</a>
                  </Button>
                </div>
              </div>
              <div className="relative hidden md:block">
                <div className="relative rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 p-8 aspect-square">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="grid grid-cols-2 gap-4 p-8">
                      {donationTypes.map((item, i) => (
                        <Card key={i} className="hover-elevate cursor-default">
                          <CardContent className="p-4 text-center space-y-2">
                            <item.icon className="w-8 h-8 mx-auto text-primary" />
                            <p className="font-medium">{item.type}</p>
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, i) => (
                <div key={i} className="text-center space-y-2" data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  <stat.icon className="w-10 h-10 mx-auto text-primary mb-4" />
                  <p className="text-3xl md:text-4xl font-bold">{stat.number}</p>
                  <p className="text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold">How It Works</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Our platform makes it simple to contribute to life-saving efforts in just a few steps.
              </p>
            </div>
            <div className="grid md:grid-cols-4 gap-8">
              {howItWorks.map((step, i) => (
                <Card key={i} className="relative overflow-visible" data-testid={`step-${step.step}`}>
                  <div className="absolute -top-4 left-4 bg-primary text-primary-foreground w-10 h-10 rounded-md flex items-center justify-center font-bold text-sm">
                    {step.step}
                  </div>
                  <CardContent className="pt-10 pb-6 px-6 space-y-4">
                    <step.icon className="w-10 h-10 text-primary" />
                    <h3 className="text-xl font-semibold">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 bg-muted/50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold">Choose Your Path</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Whether you're here to help or seeking assistance, we've got you covered.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <Card className="hover-elevate">
                <CardContent className="p-8 text-center space-y-6">
                  <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                    <HandHeart className="w-10 h-10 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-semibold">I Want to Help</h3>
                    <p className="text-muted-foreground">
                      Become a volunteer or donate to save lives. Your contribution matters.
                    </p>
                  </div>
                  <Button size="lg" className="w-full" asChild data-testid="button-help-path">
                    <a href="/api/login">Register as Helper</a>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover-elevate">
                <CardContent className="p-8 text-center space-y-6">
                  <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                    <Heart className="w-10 h-10 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-semibold">I Need Help</h3>
                    <p className="text-muted-foreground">
                      Find volunteers or donors near you. Get the assistance you need quickly.
                    </p>
                  </div>
                  <Button size="lg" variant="outline" className="w-full" asChild data-testid="button-need-path">
                    <a href="/api/login">Register for Help</a>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 text-center space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold">Ready to Make a Difference?</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join thousands of people who are already saving lives through our platform.
              </p>
            </div>
            <Button size="lg" asChild data-testid="button-cta-final">
              <a href="/api/login" className="gap-2">
                Join LifeLink Today <ArrowRight className="w-4 h-4" />
              </a>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                  <Heart className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-semibold">LifeLink</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Connecting donors, volunteers, and those in need since 2024.
              </p>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Quick Links</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#how-it-works" className="hover:text-foreground">How It Works</a></li>
                <li><a href="/api/login" className="hover:text-foreground">Register</a></li>
                <li><a href="/api/login" className="hover:text-foreground">Sign In</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Donation Guidelines</a></li>
                <li><a href="#" className="hover:text-foreground">Volunteer Training</a></li>
                <li><a href="#" className="hover:text-foreground">FAQs</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Contact</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>support@lifelink.org</li>
                <li>Emergency: 1-800-LIFELINK</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>Made with care for humanity. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
