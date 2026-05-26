import { config } from '../config.js';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

const ytdlp = '/data/data/com.termux/files/usr/bin/yt-dlp';
const ffmpegPath = '/data/data/com.termux/files/usr/bin/ffmpeg';

const tiktokDownload = {
    name: 'tiktok',
    alias: ['tt', 'ttdl'],
    category: 'descargas',
    desc: 'Descarga videos de TikTok sin marca de agua.',
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        const urlMatch = text?.match(/https?:\/\/[^\s]+/gi);
        const link = urlMatch ? urlMatch[0] : null;
        if (!link) return m.reply(`*${config.visuals.emoji2}* Ingresa un enlace de TikTok.`);

        await conn.sendMessage(m.chat, { react: { text: '⌛', key: m.key } });

        try {
            const randomId = Math.random().toString(36).substring(2, 10);
            const outputPath = path.join('tmp', `${randomId}.mp4`);

            await new Promise((resolve, reject) => {
                const proc = exec(`${ytdlp} --cookies tmp/tiktok_cookies.txt --proxy socks5://127.0.0.1:9050 --ffmpeg-location ${ffmpegPath} -f "best[ext=mp4]/best" -o "${outputPath}" "${link}"`, (err, stdout, stderr) => {
                    if (err) reject(new Error(stderr)); else resolve();
                });
                setTimeout(() => { try { proc.kill(); } catch(e){} reject(new Error("Timeout: TikTok tardó demasiado")); }, 60000);
            });

            const videoBuffer = fs.readFileSync(outputPath);
            fs.unlinkSync(outputPath);

            await conn.sendMessage(m.chat, {
                video: videoBuffer,
                mimetype: 'video/mp4',
                caption: `*${config.visuals.emoji3} TikTok*`
            }, { quoted: m });

            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

        } catch (e) {
            console.error(e);
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
            m.reply(`*${config.visuals.emoji2}* Error al descargar.`);
        }
    }
};

export default tiktokDownload;
