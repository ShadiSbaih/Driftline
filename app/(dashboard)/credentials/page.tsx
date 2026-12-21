import { ShieldEllipsis } from "lucide-react";
import { getCredentials } from "@/actions/credentials/getCredentials";
import CreateCredentialDialog from "./_components/CreateCredentialDialog";
import CredentialCard, {
  type CredentialRow,
} from "./_components/CredentialCard";

export default async function CredentialsPage() {
  const credentials = await getCredentials();

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="flex justify-between">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold">Credentials</h1>
          <p className="text-muted-foreground">
            Manage your credentials for your workflows
          </p>
        </div>
        <CreateCredentialDialog />
      </div>
      <div className="h-full py-6">
        {credentials.length === 0 ? (
          <div className="flex flex-col gap-4 items-center justify-center">
            <div className="rounded-full bg-accent w-20 h-20 flex items-center justify-center">
              <ShieldEllipsis className="h-10 w-10 text-muted-foreground" />
            </div>
            <div className="flex flex-col gap-1 text-center">
              <p className="font-bold">No credentials yet</p>
              <p className="text-sm text-muted-foreground">
                Click the button below to create your first credential
              </p>
            </div>
            <CreateCredentialDialog triggerText="Create your first credential" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {credentials.map((credential: CredentialRow) => (
              <CredentialCard
                key={credential.id}
                credential={credential}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
