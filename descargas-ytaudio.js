import { config } from '../config.js';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

const ytdlp = '/data/data/com.termux/files/usr/bin/yt-dlp';
const ffmpegPath = '/data/data/com.termux/files/usr/bin/ffmpeg';

const youtubeAudio = {
    name: 'play',
    alias: ['audio', 'yta'],
    category: 'descargas',
    desc: 'Busca y descarga audio de YouTube.',
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        if (!text) return m.reply(`*${config.visuals.emoji2}* Ingresa el nombre o enlace del audio.`);

        await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });

        try {
            const randomId = Math.random().toString(36).substring(2, 10);
            const outputPath = path.join('tmp', `${randomId}.mp3`);

            const isUrl = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/i.test(text);
            const query = isUrl ? text : `ytsearch1:${text}`;

            await new Promise((resolve, reject) => {
                exec(`${ytdlp} --cookies tmp/youtube_cookies.txt --remote-components ejs:github --ffmpeg-location ${ffmpegPath} -x --audio-format mp3 --audio-quality 0 -o "${outputPath}" "${query}"`, (err, stdout, stderr) => {
                    if (err) reject(new Error(stderr)); else resolve();
                });
            });

            const audioBuffer = fs.readFileSync(outputPath);
            fs.unlinkSync(outputPath);

            await conn.sendMessage(m.chat, {
                audio: audioBuffer,
                mimetype: 'audio/mpeg',
                fileName: `${text.slice(0, 30)}.mp3`
            }, { quoted: m });

            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

        } catch (e) {
            console.error(e);
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
            m.reply(`*${config.visuals.emoji2}* Error al descargar.`);
        }
    }
};

export default youtubeAudio;
