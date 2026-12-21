import { AuthClusterLeft, AuthClusterRight } from "@/components/StorybookAccents";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="flex w-full max-w-[1000px] items-center justify-center gap-8">
        <AuthClusterLeft className="hidden w-44 shrink-0 lg:block" />
        <div className="flex w-full max-w-md justify-center">{children}</div>
        <AuthClusterRight className="hidden w-44 shrink-0 lg:block" />
      </div>
    </div>
  );
}
