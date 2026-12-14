import { SignIn } from "@clerk/nextjs";
import { AuthForm } from "@/components/AuthForm";

const isClerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function SignInPage() {
  if (isClerkConfigured) {
    return <SignIn />;
  }
  return <AuthForm mode="sign-in" />;
}
