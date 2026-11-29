import HomeContent from "@/components/core/HomeContent";
import { getPosts } from "@/sanity/fetchPosts";
import { getPortfolioContent } from "@/sanity/fetchPortfolio";
import { getSideQuests } from "@/sanity/fetchSideQuests";
import { getVideos } from "@/sanity/fetchVideos";
import { getBooks } from "@/sanity/fetchBooks";
import { spotifyConfigured } from "@/lib/spotify";

export default async function Home() {
  const [content, posts, sideQuests, videos, books] = await Promise.all([getPortfolioContent(), getPosts().catch((error) => {
      console.error("Unable to load posts for the home page; showing none.", error);
      return [];
    }), getSideQuests(), getVideos(), getBooks()]);

  // Spotify isn't fetched here: the browser loads it from /api/listening once the page is showing,
  // so this page stays cached and navigating to it never waits on Spotify.
  // Hidden until Spotify is connected (npm run spotify:auth).

  // The home list only shows summaries, so don't send every story to the browser.
  const sideQuestSummaries = sideQuests.map((quest) => ({
    slug: quest.slug,
    name: quest.name,
    tagline: quest.tagline,
    status: quest.status,
    confidential: quest.confidential,
    draft: quest.draft,
    intro: [],
    sections: [],
  }));

  // Let's Connect only uses GitHub and email; don't send the other contact links to the browser.
  const homeContent = {
    ...content,
    contacts: (content.contacts ?? []).filter((contact) => ["github", "mail"].includes(contact.label?.trim().toLowerCase())),
  };

  return <HomeContent content={homeContent} posts={posts} sideQuests={sideQuestSummaries} videos={videos} books={books} spotifyEnabled={spotifyConfigured} />;
}
