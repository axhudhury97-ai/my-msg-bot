const http = require("http");

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "";
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN || "";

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

function getBanglishReply(incomingText) {
  const msg = (incomingText || "").trim().toLowerCase();

  if (!msg) return "Bolo, ki help lagbe? 🙂";
  if (
    ["hi", "hlo", "hello", "hey", "salam", "assalamu", "assalamualaikum"].some((k) =>
      msg.includes(k)
    )
  ) {
    return "Walaikum assalam! Kmn acho?";
  }
  if (msg.includes("kmn") || msg.includes("kemon")) {
    return "Alhamdulillah bhalo achi, tumi kmn acho?";
  }
  if (msg.includes("naam") || msg.includes("ke tumi") || msg.includes("tumi ke")) {
    return "Ami Hinata. Bolo ki niye kotha bolba?";
  }
  if (msg.includes("thanks") || msg.includes("dhonnobad")) {
    return "Welcome! Aro kichu lagle bolo.";
  }

  return "Bujhlam, ektu clear kore bolba?";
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

            const reply = getBanglishReply(message.text || "");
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
function getBanglishReply(incomingText) {
  const msg = (incomingText || '').trim().toLowerCase();

  if (!msg) return 'Bolo, ki help lagbe? 🙂';
  if (['hi', 'hlo', 'hello', 'hey', 'salam', 'assalamu'].some(k => msg.includes(k))) {
    return 'Walaikum assalam! Kmn acho?';
  }
  if (msg.includes('kmn') || msg.includes('kemon')) {
    return 'Alhamdulillah bhalo achi, tumi kmn acho?';
  }
  if (msg.includes('naam') || msg.includes('ke tumi')) {
    return 'Ami Hinata. Bolo ki niye kotha bolba?';
  }
  if (msg.includes('thanks') || msg.includes('dhonnobad')) {
    return 'Welcome! Aro kichu lagle bolo.';
  }

  return 'Bujhlam, ektu clear kore bolba?';
}
