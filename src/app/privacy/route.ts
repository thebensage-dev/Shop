import { redirect } from "next/navigation";
import { mainSiteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export function GET() {
  const main = mainSiteUrl();
  redirect(main ? `${main}/privacy` : "/");
}
