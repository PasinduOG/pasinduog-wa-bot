import { makeWASocket, DisconnectReason, useMultiFileAuthState } from "@whiskeysockets/baileys";
import pino from "pino";
import qrcode from "qrcode-terminal";
import { config } from "./config/config.js";
import main from "./utils/gemini.js";
import { markdownToWhatsApp } from "./utils/formatter.js";

const logger = pino({ level: config.logLevel });

async function connectToWhatsApp() {
    try {
        // Load auth state
        const { state, saveCreds } = await useMultiFileAuthState(config.sessionPath);

        // Create WA socket
        const sock = makeWASocket({
            auth: state,
            logger: logger,
            browser: ["WhatsApp Bot", "Chrome", "1.0.0"]
        });

        // Save Credentials
        sock.ev.on("creds.update", saveCreds);

        // Handle connection updates
        sock.ev.on("connection.update", (update) => {
            const { connection, lastDisconnect, qr } = update;

            if (qr) {
                // Display QR code
                console.log("\nScan the QR Code:\n");
                qrcode.generate(qr, { small: true });
            }

            if (connection === 'close') {
                const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
                console.log("Connection closed. Reconnecting:", shouldReconnect);

                if (shouldReconnect) {
                    connectToWhatsApp();
                }
            } else if (connection === 'open') {
                console.log("\n\n✅ Connected to WhatsApp\n\n");
            }
        });

        // Handle Messages
        sock.ev.on("messages.upsert", async (msg) => {
            const message = msg.messages[0];

            if (!message.key.fromMe && msg.type === "notify") {
                console.log("\n➡️  New Message Received from:", message.pushName || "Unknown");

                const messageText = message.message?.conversation ||
                    message.message?.extendedTextMessage?.text || "";

                const from = message.key.remoteJid;

                if (messageText.startsWith("!chat ")) {
                    try {
                        // Show online
                        await sock.sendPresenceUpdate('available', from);

                        // Show typing indicator
                        await sock.sendPresenceUpdate('composing', from);

                        // Send prompt and get gemini response
                        const response = await main(messageText);
                        const formattedResponse = markdownToWhatsApp(response);

                        // Pause typing indicator
                        await sock.sendPresenceUpdate('paused', from);

                        // Send message to WhatsApp
                        await sock.sendMessage(from, {
                            text: `Gemini ✨: ${formattedResponse}`
                        });
                        console.log("✅ Message sent\n");
                    } catch (error) {
                        console.error("❌ Error processing message", error.message);
                        await sock.sendPresenceUpdate('paused', from);
                    }
                }
            }
        });

        return sock;
    } catch (error) {
        console.log("❌ Error:", error.message);
    }
}

connectToWhatsApp();