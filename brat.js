import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

const ffmpegPath = '/data/data/com.termux/files/usr/bin/ffmpeg';
const fontFile = '/data/data/com.termux/files/usr/share/fonts/TTF/DejaVuSans-Bold.ttf';

const handler = {
    name: 'brat',
    alias: ['sbrat', 'stickerbrat'],
    category: 'stickers',
    desc: 'Crea un sticker estilo brat',
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        if (!text) return m.reply("¡Escribe un texto!");
        try {
            await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

            const randomId = Math.random().toString(36).substring(2, 10);
            const outputPath = path.join('tmp', `${randomId}.webp`);

            const safeText = text.toUpperCase().replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/:/g, "\\:").replace(/%/g, '\\%');
            
            // Cada carácter DejaVu Bold ocupa ~0.6 del fontsize de ancho
            // Máximo ancho disponible 490px con margen
            const maxWidth = 490;
            const charWidth = 0.62;
            const fontSize = Math.max(24, Math.min(130, Math.floor(maxWidth / (safeText.length * charWidth))));

            const cmd = `${ffmpegPath} -f lavfi -i color=white:size=512x512 -vf "drawtext=fontfile='${fontFile}':text='${safeText}':fontcolor=black:fontsize=${fontSize}:x=(w-text_w)/2:y=(h-text_h)/2" -frames:v 1 -c:v libwebp ${outputPath}`;

            exec(cmd, async (err, stdout, stderr) => {
                if (err) {
                    console.error(stderr);
                    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                    return await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
                }
                const stickerBuffer = fs.readFileSync(outputPath);
                fs.unlinkSync(outputPath);
                await conn.sendMessage(m.chat, { sticker: stickerBuffer }, { quoted: m });
                await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
            });

        } catch (e) {
            console.error(e);
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        }
    }
};

export default handler;
