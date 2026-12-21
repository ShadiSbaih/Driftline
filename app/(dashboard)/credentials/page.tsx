import { getCredentials } from "@/actions/credentials/getCredentials";
import { EmptyStateArt } from "@/components/StorybookAccents";
import CreateCredentialDialog from "./_components/CreateCredentialDialog";
import CredentialCard, {
  type CredentialRow,
} from "./_components/CredentialCard";

export default async function CredentialsPage() {
  const credentials = await getCredentials();

  return (
    <div className="flex h-full flex-1 flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col">
          <h1 className="text-[44px] font-medium leading-[1.1] tracking-[-0.02em]">
            Credentials
          </h1>
          <p className="mt-1 text-[16px] text-body-brown dark:text-muted-foreground">
            Manage your credentials for your workflows
          </p>
        </div>
        <CreateCredentialDialog />
      </div>
      <div className="h-full">
        {credentials.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-card bg-card px-8 py-14 text-center surface-inset">
            <EmptyStateArt variant="credentials" />
            <div className="flex flex-col gap-1">
              <p className="text-[19px] font-medium tracking-[-0.016em] text-heading-charcoal dark:text-foreground">
                No credentials yet
              </p>
              <p className="text-[15px] text-body-brown dark:text-muted-foreground">
                Click the button below to create your first credential
              </p>
            </div>
            <CreateCredentialDialog triggerText="Create your first credential" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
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
