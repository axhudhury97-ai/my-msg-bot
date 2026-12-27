const http = require("http");

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "";
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN || "";
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || "";

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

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

function normalizeQuery(text = "") {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasCharacterMatch(title, query) {
  const normTitle = normalizeQuery(title);
  const tokens = normalizeQuery(query).split(" ").filter(Boolean);
  if (!tokens.length) return false;
  return tokens.every((word) => normTitle.includes(word));
}

async function searchAnimeViralShort(rawQuery, youtubeApiKey) {
  const query = (rawQuery || "").trim();
  if (!query || !youtubeApiKey) {
    return { status: "not_available", message: "not available" };
  }

  try {
    const searchUrl =
      `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoDuration=short&maxResults=10&q=${encodeURIComponent(query + " anime")}&key=${youtubeApiKey}`;
    const res = await fetch(searchUrl);
    const data = await res.json();

    const items = Array.isArray(data.items) ? data.items : [];
    const matched = items.find((item) =>
      hasCharacterMatch(item?.snippet?.title || "", query)
    );

    if (!matched || !matched.id?.videoId) {
      return { status: "not_available", message: "not available" };
    }

    return {
      status: "ok",
      title: matched.snippet.title,
      url: `https://www.youtube.com/shorts/${matched.id.videoId}`
    };
  } catch (err) {
    return { status: "not_available", message: "not available" };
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
// ১. প্রোফাইল কার্ড আনার ফাংশন
async function getUserProfileCard(psid, pageAccessToken) {
  try {
    const res = await fetch(
      `https://graph.facebook.com/v19.0/${psid}?fields=first_name,last_name,profile_pic&access_token=${pageAccessToken}`
    );
    const data = await res.json();

    if (data.error || (!data.first_name && !data.last_name && !data.profile_pic)) {
      return { status: "not_available", message: "not available" };
    }

    const displayName = [data.first_name, data.last_name].filter(Boolean).join(" ").trim() || "Unknown User";

    return {
      status: "ok",
      name: displayName,
      profilePic: data.profile_pic || null
    };
  } catch (err) {
    return { status: "not_available", message: "not available" };
  }
}


async function sendMessage(recipientId, text) {
  if (!PAGE_ACCESS_TOKEN) {
    console.error("PAGE_ACCESS_TOKEN is missing");
    return;
  }

  const url = `https://graph.facebook.com/v21.0/me/messages?access_token=${encodeURIComponent(
    PAGE_ACCESS_TOKEN
  )}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      recipient: { id: recipientId },
      message: { text },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Messenger API error:", res.status, errText);
  }
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (urlObj.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", bot: "my-msg-bot" }));
    return;
  }

  if (urlObj.pathname === "/webhook" && req.method === "GET") {
    const mode = urlObj.searchParams.get("hub.mode");
    const token = urlObj.searchParams.get("hub.verify_token");
    const challenge = urlObj.searchParams.get("hub.challenge");

    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end(challenge || "");
      return;
    }

    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Verification failed");
    return;
  }

  if (urlObj.pathname === "/webhook" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end("EVENT_RECEIVED");

      if (body.object === "page" && Array.isArray(body.entry)) {
        for (const entry of body.entry) {
          for (const event of entry.messaging || []) {
            const senderId = event.sender && event.sender.id;
            const message = event.message;
            if (!senderId || !message || message.is_echo) continue;

            const text = (message.text || "").trim();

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
        }
      }
    } catch (err) {
      console.error("Webhook POST error:", err);
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("ERROR");
      }
    }
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`Messenger bot server listening on port ${PORT}`);
});
