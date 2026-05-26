import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import https from 'https';

const ffmpegPath = '/data/data/com.termux/files/usr/bin/ffmpeg';

const descargar = (url, dest) => new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, res => {
        if (res.statusCode === 301 || res.statusCode === 302) {
            file.close();
            return descargar(res.headers.location, dest).then(resolve).catch(reject);
        }
        res.pipe(file);
        file.on('finish', () => file.close(resolve));
    }).on('error', err => {
        fs.unlink(dest, () => {});
        reject(err);
    });
});

const handler = {
    name: 'voz',
    alias: ['tts', 'hablar', 'vozp', 'vozpt', 'vozen', 'vozin', 'vozf', 'vozfr', 'vozit'],
    category: 'tools',
    desc: 'Convierte texto a nota de voz',
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        if (!text) return m.reply("¡Escribe un texto! Ej: !voz hola cómo estás");
        try {
            await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

            const randomId = Math.random().toString(36).substring(2, 10);
            const mp3Path = path.join('tmp', `${randomId}.mp3`);
            const oggPath = path.join('tmp', `${randomId}.ogg`);

            // Google TTS
            const langs = {
                'voz': 'es', 'vozes': 'es',
                'vozp': 'pt', 'vozpt': 'pt',
                'vozen': 'en', 'vozin': 'en',
                'vozf': 'fr', 'vozfr': 'fr',
                'vozit': 'it'
            };
            const lang = langs[commandName] || 'es';
            const encoded = encodeURIComponent(text.slice(0, 200));
            const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=${lang}&client=tw-ob`;

            await descargar(url, mp3Path);

            // Convertir a ogg opus para WhatsApp con volumen alto
            exec(`${ffmpegPath} -i ${mp3Path} -af "volume=3.0" -c:a libopus -b:a 128k ${oggPath}`, async (err) => {
                if (fs.existsSync(mp3Path)) fs.unlinkSync(mp3Path);
                if (err) {
                    console.error(err);
                    if (fs.existsSync(oggPath)) fs.unlinkSync(oggPath);
                    return await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
                }
                const audioBuffer = fs.readFileSync(oggPath);
                fs.unlinkSync(oggPath);

                await conn.sendMessage(m.chat, {
                    audio: audioBuffer,
                    mimetype: 'audio/ogg; codecs=opus',
                    ptt: true
                }, { quoted: m });

                await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
            });

        } catch (e) {
            console.error(e);
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        }
    }
};

export default handler;
