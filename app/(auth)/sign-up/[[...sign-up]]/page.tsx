import { SignUp } from "@clerk/nextjs";
import { AuthForm } from "@/components/AuthForm";

const isClerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function SignUpPage() {
  if (isClerkConfigured) {
    return <SignUp />;
  }
  return <AuthForm mode="sign-up" />;
}
