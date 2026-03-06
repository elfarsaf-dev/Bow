import { makeWASocket, useMultiFileAuthState, DisconnectReason, Browsers, makeCacheableSignalKeyStore } from '@whiskeysockets/baileys';
import QRCode from 'qrcode';
import { storage } from './storage';
import pino from 'pino';

export type BotState = "connecting" | "connected" | "qr" | "disconnected";

export interface BotStatus {
  state: BotState;
  qr?: string;
  user?: { id: string; name?: string };
}

const logger = pino({ level: 'silent' });

class WhatsAppBot {
  private sock: ReturnType<typeof makeWASocket> | null = null;
  public status: BotStatus = { state: 'disconnected' };
  
  async start() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    this.status.state = 'connecting';
    this.sock = makeWASocket({
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger),
      },
      printQRInTerminal: false,
      browser: Browsers.ubuntu('Chrome'),
      connectTimeoutMs: 60000,
      defaultQueryTimeoutMs: 0,
      keepAliveIntervalMs: 30000,
      generateHighQualityLinkPreview: true,
      syncFullHistory: false,
      markOnlineOnConnect: true,
      logger,
      retryRequestDelayMs: 5000,
    });

    this.sock.ev.on('creds.update', async () => {
      await saveCreds();
    });

    this.sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;
      
      if (qr) {
        console.log('New QR Code generated');
        try {
          this.status.qr = await QRCode.toDataURL(qr);
        } catch (e) {
          console.error("Failed to generate QR data URL", e);
        }
        this.status.state = 'qr';
      }

      if (connection === 'close') {
        const statusCode = (lastDisconnect?.error as any)?.output?.statusCode;
        const reason = (lastDisconnect?.error as any)?.data?.reason;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
        console.log(`Connection closed. Status: ${statusCode}, Reason: ${reason}, Reconnecting: ${shouldReconnect}`);
        
        this.status.state = 'disconnected';
        this.status.qr = undefined;
        this.status.user = undefined;

        if (shouldReconnect) {
          setTimeout(() => this.start(), 5000);
        }
      } else if (connection === 'open') {
        console.log('WhatsApp connection opened successfully');
        this.status.state = 'connected';
        this.status.qr = undefined;
        this.status.user = {
          id: this.sock?.user?.id || '',
          name: this.sock?.user?.name || '',
        };
      }
    });

    this.sock.ev.on('messages.upsert', async (m) => {
      if (m.type === 'notify') {
        for (const msg of m.messages) {
          if (!msg.key.fromMe && msg.message) {
            const text = msg.message.conversation || msg.message.extendedTextMessage?.text;
            if (!text) continue;

            const args = text.trim().split(/ +/);
            const command = args.shift()?.toLowerCase();

            if (command === 'ping') {
              console.log('replying to', msg.key.remoteJid);
              await this.sock?.sendMessage(msg.key.remoteJid!, { text: 'pong!' });
            }

            if (command === '.yt') {
              const url = args[0];
              if (!url) {
                await this.sock?.sendMessage(msg.key.remoteJid!, { text: 'Masukan link YouTube-nya cuy! Contoh: .yt https://youtube.com/watch?v=...' });
                continue;
              }

              const sender = msg.key.remoteJid!;
              const user = await storage.getUser(sender);
              if (!user?.isPremium && (user?.downloadCount || 0) >= 10) {
                await this.sock?.sendMessage(sender, { text: 'Limit download free kamu sudah habis cuy (maks 10). Upgrade ke Premium buat unlimited!' });
                continue;
              }

              try {
                await this.sock?.sendMessage(msg.key.remoteJid!, { text: 'Sabar cuy, lagi diproses...' });
                const apiUrl = `https://api.ferdev.my.id/downloader/ytmp4?link=${encodeURIComponent(url)}&apikey=key-elfs`;
                const response = await fetch(apiUrl);
                const result = await response.json();

                if (result.success && result.data?.dlink) {
                  const { title, duration, author } = result.data.metadata;
                  const caption = `*YouTube Downloader*\n\n*Judul:* ${title}\n*Durasi:* ${duration.timestamp}\n*Channel:* ${author}\n\nSedang mengirim video...`;
                  
                  await this.sock?.sendMessage(msg.key.remoteJid!, { 
                    video: { url: result.data.dlink },
                    caption: caption
                  });
                  await storage.incrementDownload(sender);
                } else {
                  await this.sock?.sendMessage(msg.key.remoteJid!, { text: 'Gagal ambil video cuy. Pastikan link-nya bener ya.' });
                }
              } catch (e) {
                console.error('Error YT Downloader:', e);
                await this.sock?.sendMessage(msg.key.remoteJid!, { text: 'Waduh error cuy pas download videonya.' });
              }
            }

            if (command === '.tt' || command === '.tiktok') {
              const url = args[0];
              if (!url) {
                await this.sock?.sendMessage(msg.key.remoteJid!, { text: 'Masukan link TikTok-nya cuy! Contoh: .tt https://vt.tiktok.com/...' });
                continue;
              }

              const sender = msg.key.remoteJid!;
              const user = await storage.getUser(sender);
              if (!user?.isPremium && (user?.downloadCount || 0) >= 10) {
                await this.sock?.sendMessage(sender, { text: 'Limit download free kamu sudah habis cuy (maks 10). Upgrade ke Premium buat unlimited!' });
                continue;
              }

              try {
                await this.sock?.sendMessage(msg.key.remoteJid!, { text: 'Sabar cuy, TikTok lagi diproses...' });
                const apiUrl = `https://api.ferdev.my.id/downloader/tiktok?link=${encodeURIComponent(url)}&apikey=key-elfs`;
                const response = await fetch(apiUrl);
                const result = await response.json();

                if (result.success && result.data?.play) {
                  const { title, author } = result.data;
                  const caption = `*TikTok Downloader*\n\n*Deskripsi:* ${title || '-'}\n*Nickname:* ${author.nickname}\n*Username:* @${author.unique_id}\n\nSedang mengirim video...`;
                  
                  await this.sock?.sendMessage(msg.key.remoteJid!, { 
                    video: { url: result.data.play },
                    caption: caption
                  });
                  await storage.incrementDownload(sender);
                } else {
                  await this.sock?.sendMessage(msg.key.remoteJid!, { text: 'Gagal ambil video TikTok cuy. Coba cek link-nya lagi.' });
                }
              } catch (e) {
                console.error('Error TikTok Downloader:', e);
                await this.sock?.sendMessage(msg.key.remoteJid!, { text: 'Waduh error cuy pas download TikTok-nya.' });
              }
            }
          }
        }
      }
    });
  }

  async sendMessage(number: string, message: string) {
    if (this.status.state !== 'connected' || !this.sock) {
      throw new Error("Bot is not connected");
    }
    const jid = number.includes('@s.whatsapp.net') ? number : `${number}@s.whatsapp.net`;
    await this.sock.sendMessage(jid, { text: message });
  }

  async logout() {
    if (this.sock) {
      await this.sock.logout();
      this.status = { state: 'disconnected' };
      this.sock = null;
    }
  }
}

export const waBot = new WhatsAppBot();
