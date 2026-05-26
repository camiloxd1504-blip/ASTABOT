import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import https from 'https';
import http from 'http';

const ffmpegPath = '/data/data/com.termux/files/usr/bin/ffmpeg';

const mensajes = [
    (u, p) => `🌈 *@${u}* salió con *${p}%* de cacorro... bb ya suéltate el moño 💅`,
    (u, p) => `🏳️‍🌈 ALERTA: *@${u}* marcó *${p}%* en el cacorrómetro. El arcoíris ya te mandó el grupo de WhatsApp 🌈`,
    (u, p) => `💅 *@${u}* tiene *${p}%* de pájaro... y su playlist de Bad Bunny lo confirma todo 🦜`,
    (u, p) => `🌈 El detector no miente: *@${u}* es *${p}%* culiao. Hasta el perro del vecino lo notó 🐶`,
    (u, p) => `🎀 *@${u}* registró *${p}%*... suficiente pa que te manden la invitación del desfile bb ✨`,
    (u, p) => `💖 Oe *@${u}* saliste *${p}%* marico. Ni modo, el arcoíris te adoptó 🌈`,
    (u, p) => `🌈 *${p}%* de cacorro puro detectado en *@${u}*. Freddie Mercury te manda un beso 💋`,
    (u, p) => `🦄 *@${u}* tiene *${p}%*... tranquilo bb que aquí no se juzga, mucho 😂🌈`,
    (u, p) => `🎆 Oye *@${u}* con ese *${p}%* ya te ganaste el carnet del club arcoíris 🏳️‍🌈💅`,
    (u, p) => `🌈 La ciencia confirmó: *@${u}* es *${p}%* pargo. Lady Gaga ya te sigue en Instagram 🎤`
];

const descargarImagen = (url, dest) => new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    proto.get(url, res => {
        if (res.statusCode === 301 || res.statusCode === 302) {
            file.close();
            return descargarImagen(res.headers.location, dest).then(resolve).catch(reject);
        }
        res.pipe(file);
        file.on('finish', () => file.close(resolve));
    }).on('error', err => {
        fs.unlink(dest, () => {});
        reject(err);
    });
});

const handler = {
    name: 'gay',
    alias: ['gaymeter', 'gaytest'],
    category: 'fun',
    desc: 'Mide el porcentaje gay con filtro arcoíris en tu foto de perfil',
    run: async (conn, m) => {
        try {
            await conn.sendMessage(m.chat, { react: { text: '🌈', key: m.key } });

            let targetJid = m.sender;
            if (m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]) {
                targetJid = m.message.extendedTextMessage.contextInfo.mentionedJid[0];
            }

            const user = targetJid.split('@')[0].split(':')[0];
            const porcentaje = Math.floor(Math.random() * 101);
            const mensaje = mensajes[Math.floor(Math.random() * mensajes.length)](user, porcentaje);

            let ppUrl;
            try {
                ppUrl = await conn.profilePictureUrl(targetJid, 'image');
            } catch {
                ppUrl = null;
            }

            const randomId = Math.random().toString(36).substring(2, 10);
            const inputPath = path.join('tmp', `${randomId}_input.jpg`);
            const outputPath = path.join('tmp', `${randomId}_output.jpg`);

            if (ppUrl) {
                await descargarImagen(ppUrl, inputPath);
            } else {
                const fs2 = await import('fs');
                fs2.default.copyFileSync('tmp/default_avatar.jpg', inputPath);
            }

            const cmd = `${ffmpegPath} -i ${inputPath} -f lavfi -i "color=size=512x512:rate=1,geq=r='255*abs(sin(X/512*3.14))':g='255*abs(sin(X/512*3.14+2.09))':b='255*abs(sin(X/512*3.14+4.18))'" -filter_complex "[0:v]scale=512:512[base];[1:v]scale=512:512[rainbow];[base][rainbow]blend=all_mode=screen:all_opacity=0.35[out]" -map "[out]" -frames:v 1 -q:v 2 ${outputPath}`;

            exec(cmd, async (err, stdout, stderr) => {
                if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                if (err) {
                    console.error(stderr);
                    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                    return await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
                }
                const imgBuffer = fs.readFileSync(outputPath);
                fs.unlinkSync(outputPath);

                await conn.sendMessage(m.chat, {
                    image: imgBuffer,
                    caption: mensaje,
                    mentions: [targetJid]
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
