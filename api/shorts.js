const CHANNEL_ID = 'UClMlhhH0Yd2to49k3y239hg';
const SHORTS_URL = 'https://www.youtube.com/@dolphinspidy4029/shorts';
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');

  try {
    const htmlRes = await fetch(SHORTS_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const matches = [...html.matchAll(/\/shorts\/([A-Za-z0-9_-]{11})/g)].map((m) => m[1]);
      const unique = [...new Set(matches)].slice(0, 4);
      if (unique.length === 4) {
        return res.status(200).json({ shorts: unique.map((youtubeId, i) => ({ id: `0${i + 1}`, youtubeId })) });
      }
    }
  } catch {
    // Fall through to official YouTube RSS feed
  }

  try {
    const rssRes = await fetch(RSS_URL);
    if (rssRes.ok) {
      const xml = await rssRes.text();
      const matches = [...xml.matchAll(/<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>/g)].map((m) => m[1]);
      const unique = [...new Set(matches)].slice(0, 4);
      if (unique.length > 0) {
        return res.status(200).json({ shorts: unique.map((youtubeId, i) => ({ id: `0${i + 1}`, youtubeId })) });
      }
    }
  } catch {
    // Fall through to 502 so client keeps its built-in fallback
  }

  return res.status(502).json({ error: 'Unable to fetch shorts right now' });
}
