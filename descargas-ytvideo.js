import { config } from '../config.js';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import axios from 'axios';

const ytdlp = '/data/data/com.termux/files/usr/bin/yt-dlp';

const youtubeVideo = {
    name: 'play2',
    alias: ['ytv', 'playvid'],
    category: 'descargas',
    desc: 'Busca y descarga videos de YouTube.',
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        if (!text) return m.reply(`*${config.visuals.emoji2}* Ingresa el nombre o enlace del video.`);

        await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });

        try {
            let videoUrl;
            const isUrl = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/i.test(text);

            if (isUrl) {
                videoUrl = text;
            } else {
                videoUrl = `ytsearch1:${text}`;
            }

            const randomId = Math.random().toString(36).substring(2, 10);
            const outputPath = path.join('tmp', `${randomId}.mp4`);

            await new Promise((resolve, reject) => {
                const proc = exec(`${ytdlp} --cookies tmp/youtube_cookies.txt --remote-components ejs:github -f "best[ext=mp4][height<=480]/best[ext=mp4]/best" -o "${outputPath}" "${videoUrl}"`, (err, stdout, stderr) => {
                    if (err) reject(new Error(stderr)); else resolve();
                });
                setTimeout(() => { try { proc.kill(); } catch(e){} reject(new Error("Timeout: descarga tardó demasiado")); }, 90000);
            });

            const videoBuffer = fs.readFileSync(outputPath);
            fs.unlinkSync(outputPath);

            await conn.sendMessage(m.chat, {
                video: videoBuffer,
                mimetype: 'video/mp4',
                caption: `*${config.visuals.emoji3}* Video descargado.`
            }, { quoted: m });

            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

        } catch (e) {
            console.error(e);
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
            m.reply(`*${config.visuals.emoji2}* Error: ${e.message}`);
        }
    }
};

export default youtubeVideo;
