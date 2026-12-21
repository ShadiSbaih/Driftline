// lib/helper/appUrl.ts — getAppUrl (notes-12 §1.14).
// Used by the cron route to call the execute API on itself.

export function getAppUrl(path: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${appUrl}/${path}`;
}
