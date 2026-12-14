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
      <Card className="border border-separate shadow-sm rounded-lg overflow-hidden hover:shadow-md dark:shadow-primary/30">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <ShieldEllipsis className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-bold">{credential.name}</p>
              <p className="text-sm text-muted-foreground">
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
            <TrashIcon size={16} />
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
