
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const P = require("pino");
const qrcode = require("qrcode-terminal");
const { menu } = require("./commands");
const config = require("./config");

async function iniciarBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("auth");

  const sock = makeWASocket({
    auth: state,
    logger: P({ level: "silent" }),
    browser: ["VOid BOT", "Chrome", "1.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      qrcode.generate(qr, { small: true });
      console.log("Escaneie o QR Code!");
    }

    if (connection === "open") {
      console.log("VOid BOT conectado!");
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code !== DisconnectReason.loggedOut) {
        iniciarBot();
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];

    if (!msg.message || msg.key.fromMe) return;

    const texto =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text || "";

    if (texto === "/menu") {
      await sock.sendMessage(msg.key.remoteJid, {
        text: menu()
      });
    }

    if (texto === "/ping") {
      await sock.sendMessage(msg.key.remoteJid, {
        text: "🤖 VOid BOT está online!"
      });
    }
  });
}

iniciarBot();
