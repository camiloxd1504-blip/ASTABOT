import fs from 'fs-extra';
import path from 'path';
import { exec } from 'child_process';
import { downloadContentFromMessage } from 'todleys';

const ffmpegPath = '/data/data/com.termux/files/usr/bin/ffmpeg';
const configPath = path.join(process.cwd(), 'jsons', 'botconfig.json');

const handler = {
    name: 'setimg',
    alias: ['setfoto', 'setpp'],
    category: 'owner',
    desc: 'Cambia la foto de perfil del bot',
    isOwner: true,
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        try {
            const q = m.quoted ? m.quoted : m;
            const mime = (q.msg || q).mimetype || '';
            if (!/image/.test(mime)) return m.reply("Cita una imagen.");

            const stream = await downloadContentFromMessage(q.msg || q, 'image');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);

            const randomId = Math.random().toString(36).substring(2, 10);
            const inputPath = path.join('tmp', `${randomId}_in.jpg`);
            const outputPath = path.join('tmp', `${randomId}_out.jpg`);

            await fs.writeFile(inputPath, buffer);

            // Recortar a cuadrado 640x640
            await new Promise((resolve, reject) => {
                exec(`${ffmpegPath} -i ${inputPath} -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=640:640" -frames:v 1 ${outputPath}`, (err) => {
                    if (err) reject(err); else resolve();
                });
            });

            const finalBuffer = await fs.readFile(outputPath);
            if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
            if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);

            await conn.updateProfilePicture(conn.user.id, finalBuffer);

            const imgPath = path.join(process.cwd(), 'jsons', 'botbanner.jpg');
            await fs.writeFile(imgPath, finalBuffer);

            if (!await fs.pathExists(configPath)) await fs.writeJson(configPath, {});
            const data = await fs.readJson(configPath);
            data.banner = imgPath;
            await fs.writeJson(configPath, data);

            m.reply("✅ Foto de perfil actualizada.");
        } catch (e) {
            console.error(e);
            m.reply("Error: " + e.message);
        }
    }
};
export default handler;
