"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ShieldEllipsis, TrashIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import DeleteCredentialDialog from "./DeleteCredentialDialog";

// Minimal structural type for a credential row. The full Credential
// model lives in Prisma (id, userId, name, value, createdAt); the
// card only needs the id, name and creation date, and the delete
// dialog needs the name (composite key userId + name).
export type CredentialRow = {
  id: string;
  name: string;
  createdAt: Date;
};

export default function CredentialCard({
  credential,
}: {
  credential: CredentialRow;
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      <Card className="overflow-hidden">
        <CardContent className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-plum-violet text-white">
              <ShieldEllipsis className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[17px] font-medium tracking-[-0.013em] text-heading-charcoal dark:text-foreground">
                {credential.name}
              </p>
              <p className="text-sm text-muted-gray">
                Created {format(credential.createdAt, "PPP")}
              </p>
            </div>
          </div>
          <Button
            variant="destructive"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => setIsDeleteOpen(true)}
          >
            <TrashIcon size={14} />
            Delete
          </Button>
        </CardContent>
      </Card>
      <DeleteCredentialDialog
        open={isDeleteOpen}
        setOpen={setIsDeleteOpen}
        credentialName={credential.name}
      />
    </>
  );
}
