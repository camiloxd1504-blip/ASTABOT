import { config } from '../config.js';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

const ytdlp = '/data/data/com.termux/files/usr/bin/yt-dlp';
const ffmpegPath = '/data/data/com.termux/files/usr/bin/ffmpeg';

const spotifyDownload = {
    name: 'spotify',
    alias: ['sp', 'spdls'],
    category: 'descargas',
    desc: 'Descarga música de Spotify por nombre o enlace.',
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        if (!text) return m.reply(`*${config.visuals.emoji2}* Escribe el nombre o enlace de la canción. Ej: !spotify bad bunny tití me preguntó`);

        await conn.sendMessage(m.chat, { react: { text: '⌛', key: m.key } });

        try {
            const randomId = Math.random().toString(36).substring(2, 10);
            const outputPath = path.join('tmp', `${randomId}.mp3`);

            const isUrl = /https?:\/\/[^\s]+/i.test(text);
            const query = isUrl ? text : `ytsearch1:${text}`;

            await new Promise((resolve, reject) => {
                exec(`${ytdlp} --ffmpeg-location ${ffmpegPath} -x --audio-format mp3 --audio-quality 0 -o "${outputPath}" "${query}"`, (err, stdout, stderr) => {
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

export default spotifyDownload;
