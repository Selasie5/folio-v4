import Dock from "@/components/layout/Dock";
import { getPortfolioContent } from "@/sanity/fetchPortfolio";

const FALLBACK_MAIL = "mailto:selasisepenu5@gmail.com";

/** Reads the email link from the same contact list the home page uses, then renders the dock. */
export default async function SiteDock() {
  const content = await getPortfolioContent().catch(() => null);
  const mail = content?.contacts?.find((contact) => contact.label?.trim().toLowerCase() === "mail")?.href;
  return <Dock mailHref={mail || FALLBACK_MAIL} />;
}
