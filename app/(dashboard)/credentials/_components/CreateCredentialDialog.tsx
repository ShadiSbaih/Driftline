"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, ShieldEllipsis } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import CustomDialogHeader from "@/components/CustomDialogHeader";
import { createCredential } from "@/actions/credentials/createCredential";
import {
  createCredentialSchema,
  type createCredentialSchemaType,
} from "@/schema/credential";

export default function CreateCredentialDialog({
  triggerText,
}: {
  triggerText?: string;
}) {
  const [open, setOpen] = useState(false);
  const [showValue, setShowValue] = useState(false);

  const form = useForm<createCredentialSchemaType>({
    resolver: zodResolver(createCredentialSchema),
    defaultValues: {
      name: "",
      value: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (values: createCredentialSchemaType) => createCredential(values),
    onSuccess: () => {
      toast.success("Credential created", { id: "create-credential" });
      setShowValue(false);
      setOpen(false);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to create credential",
        { id: "create-credential" }
      );
    },
  });

  const onSubmit = (values: createCredentialSchemaType) => {
    toast.loading("Creating credential", { id: "create-credential" });
    mutate(values);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isPending) return;
        form.reset();
        setShowValue(false);
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <ShieldEllipsis className="h-4 w-4" />
          {triggerText ?? "Create"}
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-0 overflow-hidden p-0">
        <CustomDialogHeader icon={ShieldEllipsis} title="Create credential" />
        <div className="p-6">
          <Form {...form}>
            <form
              className="w-full space-y-6"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      Name
                      <span className="text-xs text-primary">(required)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        maxLength={30}
                        disabled={isPending}
                        placeholder="e.g. Groq API Key"
                      />
                    </FormControl>
                    <FormDescription>
                      Enter a unique name for this credential (max 30 characters)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      Value
                      <span className="text-xs text-primary">(required)</span>
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          {...field}
                          type={showValue ? "text" : "password"}
                          autoComplete="new-password"
                          maxLength={500}
                          disabled={isPending}
                          placeholder="Paste secret key or token"
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={showValue ? "Hide value" : "Show value"}
                          onClick={() => setShowValue((prev) => !prev)}
                          className="absolute right-0.5 top-1/2 h-8 w-8 -translate-y-1/2"
                        >
                          {showValue ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </Button>
                      </div>
                    </FormControl>
                    <FormDescription>
                      Encrypted at rest with AES-256-CBC (max 500 characters)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full gap-2" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {isPending ? "Creating..." : "Proceed"}
              </Button>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
