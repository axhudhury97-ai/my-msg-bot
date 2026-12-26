function getLocalBanglishReply(incomingText) {
  const raw = (incomingText || "").trim();
  const msg = raw.toLowerCase();
  const clean = msg.replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();

  if (!clean) return "blbe";
  if (["bolo", "bll", "bol"].includes(clean)) return "blbe";
  if (["acho", "aco"].includes(clean)) return "aco";
  if (["assalamu alaikum", "assalamualaikum", "salam", "assalamu"].includes(clean)) {
    return "walaikum Assalam";
  }
  if (["hi", "hlw", "hlo", "hello"].includes(clean)) return "Hi";
  if (["kmn aco", "kmn acho", "kemon aco", "kemon acho", "kmn", "kemon"].includes(clean)) {
    return "alhumdulillha vlo tmi kmn aco";
  }
  if (["ki kro", "ki koro", "koro"].includes(clean)) {
    return "tmr shathe Kotha bli tmi ki kro";
  }
  if (["khaico", "khaicho", "khaiso"].includes(clean)) {
    return "hea tmi khaico";
  }
  if (["good night", "gn", "goodnight"].includes(clean)) {
    return "Good night 🌃";
  }
  if (clean.includes("ke tumi") || clean.includes("k tmi") || clean.includes("tumi ke")) {
    return "Ami Hinata. R tmi?";
  }
  if (clean.includes("thanks") || clean.includes("dhonnobad") || clean === "wlc") {
    return "wlc🙂";
  }

  return "Bujhlam, ektu clear kore bolba?";
}
function extractAniSearchQuery(incomingText) {
  const raw = (incomingText || "").trim();
  const match = raw.match(/^\/aniscrh(?:@\w+)?\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

async function searchAnimeViralShort(characterName) {
  const query = `${characterName} anime edit short viral clip`;

  if (!YOUTUBE_API_KEY) {
    return {
      title: `${characterName} viral clips`,
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
    };
  }

  const endpoint =
    `https://www.googleapis.com/youtube/v3/search` +
    `?part=snippet&type=video&videoDuration=short&maxResults=5` +
    `&q=${encodeURIComponent(query)}&key=${encodeURIComponent(YOUTUBE_API_KEY)}`;

  const res = await fetch(endpoint);
  if (!res.ok) throw new Error(`YouTube API error: ${res.status}`);

  const data = await res.json();
  const items = Array.isArray(data.items) ? data.items : [];
  if (!items.length) return null;

  const best = items[0];
  const videoId = best.id?.videoId;
  if (!videoId) return null;

  return {
    title: best.snippet?.title || `${characterName} Short`,
    url: `https://www.youtube.com/shorts/${videoId}`,
  };
}

async function getUserProfileCard(psid) {
  let profile = {};
  if (PAGE_ACCESS_TOKEN) {
    const url =
      `https://graph.facebook.com/v21.0/${encodeURIComponent(psid)}` +
      `?fields=first_name,last_name,profile_pic&access_token=${encodeURIComponent(PAGE_ACCESS_TOKEN)}`;
    const res = await fetch(url);
    if (res.ok) profile = await res.json();
  }

  const fullName =
    [profile.first_name, profile.last_name].filter(Boolean).join(" ") || "Messenger User";
  const picUrl = profile.profile_pic || "Not available";

  return (
    `╔══════════════════════╗\n` +
    `   ✨ 𝗛𝗜𝗡𝗔𝗧𝗔 𝗣𝗥𝗢𝗙𝗜𝗟𝗘 ✨\n` +
    `╚══════════════════════╝\n` +
    `👤 𝗡𝗮𝗺𝗲: ${fullName}\n` +
    `🎂 𝗕𝗶𝗿𝘁𝗵𝗱𝗮𝘆: Private / Not shared by Meta\n` +
    `⏳ 𝗔𝗴𝗲: N/A\n` +
    `🖼️ 𝗣𝗣: ${picUrl}`
  );const text = (message.text || "").trim();

if (/^\/pp(?:@\w+)?$/i.test(text)) {
  const card = await getUserProfileCard(senderId);
  await sendMessage(senderId, card);
  continue;
}

const aniQuery = extractAniSearchQuery(text);
if (aniQuery) {
  try {
    const result = await searchAnimeViralShort(aniQuery);
    if (!result) {
      await sendMessage(senderId, `"${aniQuery}"-er kono short clip pelam na.`);
    } else {
      await sendMessage(senderId, `🎬 ${result.title}\n${result.url}`);
    }
  } catch (err) {
    console.error("aniscrh error:", err);
    await sendMessage(senderId, "Ekhon clip khujte parchi na, ektu por try koro.");
  }
  continue;
}

const reply = getLocalBanglishReply(text);
await sendMessage(senderId, reply);

}
