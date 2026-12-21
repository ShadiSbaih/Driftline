"use client";

import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const isSignUp = mode === "sign-up";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsPending(true);
    try {
      const response = await fetch(isSignUp ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isSignUp ? { name, email, password } : { email, password },
        ),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "Something went wrong");
        return;
      }
      toast.success(isSignUp ? "Account created" : "Signed in");
      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Card className="w-full max-w-md p-2">
      <CardHeader className="items-center gap-2 pb-4 text-center">
        <Logo />
        <h1 className="pt-2 text-[23px] font-medium leading-[1.15] tracking-[-0.019em] text-heading-charcoal dark:text-foreground">
          {isSignUp ? "Create an account" : "Welcome back"}
        </h1>
        <CardDescription className="text-[15px] text-body-brown dark:text-muted-foreground">
          {isSignUp ? "Sign up to start building scraping workflows" : "Sign in to your account"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignUp && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                disabled={isPending}
                aria-invalid={Boolean(error) || undefined}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) setError(null);
                }}
                required
              />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              disabled={isPending}
              aria-invalid={Boolean(error) || undefined}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError(null);
              }}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                minLength={isSignUp ? 6 : undefined}
                disabled={isPending}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error ? "auth-form-error" : undefined}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) setError(null);
                }}
                className="pr-10"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-0.5 top-1/2 h-8 w-8 -translate-y-1/2"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </div>
            {isSignUp && (
              <p className="text-xs text-muted-foreground">At least 6 characters</p>
            )}
          </div>
          {error && (
            <p id="auth-form-error" role="alert" className="text-sm text-alert-red">
              {error}
            </p>
          )}
          <Button type="submit" disabled={isPending} className="mt-1 w-full">
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {isSignUp ? "Sign up" : "Sign in"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          {isSignUp ? "Already have an account? " : "Don't have an account? "}
          <Link
            href={isSignUp ? "/sign-in" : "/sign-up"}
            className={buttonVariants({ variant: "link", size: "sm" })}
          >
            {isSignUp ? "Sign in" : "Sign up"}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
