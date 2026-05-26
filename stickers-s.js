import { config } from '../config.js';
import { getDynamicConfig } from '../config/config.js';
import { downloadContentFromMessage } from 'todleys';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

const sCommand = {
    name: 's',
    alias: ['sticker', 'stiker'],
    category: 'stickers',
    desc: 'Convierte imágenes, videos y stickers.',
    isGroup: false,

    run: async (conn, m) => {
        try {
            const q = m.quoted ? m.quoted : m;
            const mime = (q.msg || q).mimetype || '';
            const msgType = Object.keys((q.message || q.msg || {}))[0] || '';

            const isImage = /image/.test(mime);
            const isVideo = /video/.test(mime);
            const isSticker = msgType.toLowerCase().includes('sticker') && !msgType.includes('lottie');

            if (!isImage && !isVideo && !isSticker) {
                return m.reply(`*${config.visuals.emoji2}* Responde a una imagen, video o sticker normal.`);
            }

            const randomId = Math.random().toString(36).substring(2, 10);
            const ffmpegPath = '/data/data/com.termux/files/usr/bin/ffmpeg';

            if (isSticker) {
                try {
                    const stream = await downloadContentFromMessage(q.msg || q, 'sticker');
                    let buffer = Buffer.from([]);
                    for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);

                    const inputPath = path.join('tmp', `${randomId}_sticker.webp`);
                    const outputPath = path.join('tmp', `${randomId}_out.webp`);
                    fs.writeFileSync(inputPath, buffer);

                    // Reconvertir para quitar metadatos y agregar marca de agua
                    const metadata = JSON.stringify({
                        "sticker-pack-id": "xorrita",
                        "sticker-pack-name": "xorrita",
                        "sticker-pack-publisher": "xorrita"
                    });
                    const metaPath = path.join('tmp', `${randomId}_meta.txt`);
                    fs.writeFileSync(metaPath, metadata);

                    exec(`${ffmpegPath} -i ${inputPath} -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000@0" -c:v libwebp -b:v 300k -pix_fmt rgba ${outputPath}`, async (err) => {
                        [inputPath, metaPath].forEach(p => fs.existsSync(p) && fs.unlinkSync(p));
                        if (err) {
                            if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                            return m.reply(`*${config.visuals.emoji2}* Error al procesar sticker.`);
                        }
                        const stickerBuffer = fs.readFileSync(outputPath);
                        fs.unlinkSync(outputPath);
                        await conn.sendMessage(m.chat, { 
                            sticker: stickerBuffer,
                            packname: 'xorrita',
                            author: 'xorrita'
                        }, { quoted: m });
                    });
                    return;
                } catch (e) {
                    return m.reply(`*${config.visuals.emoji2}* Error con este sticker.`);
                }
            }

            const stream = await downloadContentFromMessage(q.msg || q, isImage ? 'image' : 'video');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);

            if (isImage) {
                const inputPath = path.join('tmp', `${randomId}.jpg`);
                const outputPath = path.join('tmp', `${randomId}.webp`);
                fs.writeFileSync(inputPath, buffer);
                const ffmpegFilter = 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000@0';
                exec(`${ffmpegPath} -i ${inputPath} -vf "${ffmpegFilter}" -c:v libwebp -b:v 300k -pix_fmt rgba ${outputPath}`, async (err) => {
                    if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                    if (err) {
                        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                        return m.reply(`*${config.visuals.emoji2}* Error: ${err.message}`);
                    }
                    const stickerBuffer = fs.readFileSync(outputPath);
                    fs.unlinkSync(outputPath);
                    await conn.sendMessage(m.chat, { 
                        sticker: stickerBuffer,
                        packname: 'xorrita',
                        author: 'xorrita'
                    }, { quoted: m });
                });
            } else {
                const inputPath = path.join('tmp', `${randomId}.mp4`);
                const outputPath = path.join('tmp', `${randomId}.webp`);
                fs.writeFileSync(inputPath, buffer);
                const ffmpegFilter = 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000@0,fps=15';
                exec(`${ffmpegPath} -i ${inputPath} -t 6 -vf "${ffmpegFilter}" -c:v libwebp -b:v 300k -loop 0 -pix_fmt rgba -an ${outputPath}`, async (err) => {
                    if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                    if (err) {
                        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                        return m.reply(`*${config.visuals.emoji2}* Error: ${err.message}`);
                    }
                    const stickerBuffer = fs.readFileSync(outputPath);
                    fs.unlinkSync(outputPath);
                    await conn.sendMessage(m.chat, { 
                        sticker: stickerBuffer,
                        packname: 'xorrita',
                        author: 'xorrita'
                    }, { quoted: m });
                });
            }

        } catch (e) {
            console.error(e);
            m.reply(`*${config.visuals.emoji2}* Error al convertir.`);
        }
    }
};

export default sCommand;
