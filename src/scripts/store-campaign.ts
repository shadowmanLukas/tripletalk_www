// Runs on pages with the website's own store buttons (not /get, which sets its
// own links). A visitor who came from an ad (?utm_source=...) gets store links
// tagged with that campaign, so installs from the ad can be told apart from
// organic website traffic: Google Play referrer (Play Console, GA4 TripleTalk
// App first user source) and App Store ct (App Analytics > Campaigns).
// The campaign is kept for the browser session, so it survives moving between pages.
import {
  campaignFromSearch,
  sanitizeToken,
  storeLinks,
  type Campaign,
} from "../lib/store-redirect";

const storageKey = "tripletalk-campaign-v1";

function storedCampaign(): Campaign | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Campaign>;
    const source = sanitizeToken(parsed.source);
    const medium = sanitizeToken(parsed.medium);
    if (!source || !medium) return null;
    return { source, medium, campaign: sanitizeToken(parsed.campaign) };
  } catch {
    return null;
  }
}

export function initStoreCampaign(doc: Document = document): void {
  const win = doc.defaultView;
  if (!win) return;
  const fromUrl = campaignFromSearch(win.location.search);
  if (fromUrl) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(fromUrl));
    } catch {
      // Storage can be blocked; links on this page are still tagged.
    }
  }
  const campaign = fromUrl ?? storedCampaign();
  if (!campaign) return;
  const links = storeLinks(campaign.source, campaign.medium, campaign.campaign);
  doc
    .querySelectorAll<HTMLAnchorElement>(
      "[data-campaign-links] a[data-store='app_store']",
    )
    .forEach((link) => link.setAttribute("href", links.appStore));
  doc
    .querySelectorAll<HTMLAnchorElement>(
      "[data-campaign-links] a[data-store='google_play']",
    )
    .forEach((link) => link.setAttribute("href", links.googlePlay));
}

initStoreCampaign();
