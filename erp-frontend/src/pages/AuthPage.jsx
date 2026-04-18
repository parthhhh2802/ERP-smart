import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Boxes, Loader2 } from "lucide-react";
import { getAuth, login, register } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    const auth = getAuth();
    if (auth?.token) navigate("/");
  }, [navigate]);

  async function handleSignIn(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e) {
    e.preventDefault();
    setLoading(true);
    try {
      // Backend decides the default role (e.g., first user becomes admin).
      await register(email, password, null);
      toast.success("Account created! You're now signed in.");
      navigate("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-up failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left: brand panel */}
      <div
        className="hidden lg:flex flex-col justify-between p-12 text-primary-foreground relative overflow-hidden"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Boxes className="h-6 w-6" />
          </div>
          <div>
            <div className="font-display font-bold text-xl">SmartBizz</div>
            <div className="text-xs opacity-80">ERP Suite</div>
          </div>
        </div>
        <div className="relative z-10">
          <h2 className="font-display text-4xl font-bold leading-tight">
            Run your entire business from one beautiful dashboard.
          </h2>
          <p className="mt-4 text-base opacity-90 max-w-md">
            Inventory, sales, purchases and people — unified, real-time, and built for modern teams.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4 max-w-md">
            {[
              { k: "Modules", v: "4 in 1" },
              { k: "Real-time", v: "Live sync" },
              { k: "Roles", v: "Admin / Staff" },
              { k: "Setup", v: "Zero config" },
            ].map((s) => (
              <div
                key={s.k}
                className="rounded-xl bg-white/10 backdrop-blur p-4 border border-white/15"
              >
                <div className="text-xs opacity-80">{s.k}</div>
                <div className="text-lg font-semibold mt-0.5">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="text-xs opacity-70">© SmartBizz ERP</div>
        <div
          aria-hidden
          className="absolute -right-32 -bottom-32 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,0.18), transparent 70%)" }}
        />
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ background: "var(--gradient-primary)" }}
            >
              <Boxes className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl">SmartBizz ERP</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold">Welcome</h1>
          <p className="text-muted-foreground text-sm mt-1 mb-6">
            Sign in to continue or create a new account.
          </p>

          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="si-email">Email</Label>
                  <Input
                    id="si-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="si-pw">Password</Label>
                  <Input
                    id="si-pw"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full" size="lg">
                  {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Sign in
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="su-name">Full name</Label>
                  <Input
                    id="su-name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="su-email">Email</Label>
                  <Input
                    id="su-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="su-pw">Password</Label>
                  <Input
                    id="su-pw"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full" size="lg">
                  {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Create account
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  The first user to sign up becomes the admin.
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
