export default async function getStreamInfo(
  animeId,
  episodeId,
  provider = "megaplay-anilist",
  type = "sub",
  title = ""
) {
  const lang = type === "dub" ? "dub" : "sub";
  const apiBase = (
    import.meta.env.VITE_API_URL || "https://anime-details-api.vercel.app/api"
  ).replace(/\/$/, "");

  try {
    const response = await fetch(
      `${apiBase}/stream/resolve/${animeId}?ep=${episodeId}&lang=${lang}`,
      {
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (response.ok) {
      const json = await response.json();
      const resolvedUrl = json?.embed || json?.url || json?.results?.embed || json?.results?.url;

      if (json?.success !== false && resolvedUrl) {
        return {
          provider: json?.source || provider,
          iframe: true,
          type: lang,
          title,
          url: resolvedUrl,
          embed: resolvedUrl,
          source: json?.source || provider,
        };
      }
    }
  } catch (error) {
    console.warn("Primary stream resolver failed, using fallback iframe URL:", error);
  }

  const megaplay =
    import.meta.env.VITE_MEGAPLAY_URL || "https://megaplayproxy1.vercel.app";
  const base = megaplay.replace(/\/$/, "");
  const idType = provider === "megaplay-mal" ? "mal" : "anilist";
  const url = `${base}/watch/${animeId}?ep=${episodeId}&lang=${lang}&idType=${idType}`;

  return {
    provider,
    iframe: true,
    type: lang,
    title,
    url,
    embed: url,
    idType,
  };
}
