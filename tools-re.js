import { downloadContentFromMessage } from 'todleys';

const handler = {
    name: 're',
    alias: ['reveal', 'revelar'],
    category: 'tools',
    desc: 'Revela mensajes, fotos o videos de una sola vez',
    run: async (conn, m) => {
        try {
            if (!m.quoted) return m.reply("Cita un mensaje de una sola vez.");

            await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

            const msg = m.quoted.message || m.quoted;
            const type = Object.keys(msg)[0];

            const viewOnceTypes = [
                'imageMessage', 'videoMessage',
                'viewOnceMessage', 'viewOnceMessageV2',
                'viewOnceMessageV2Extension'
            ];

            let realMsg = msg;
            let realType = type;

            if (type === 'viewOnceMessage' || type === 'viewOnceMessageV2' || type === 'viewOnceMessageV2Extension') {
                realMsg = msg[type].message;
                realType = Object.keys(realMsg)[0];
            }

            if (realType !== 'imageMessage' && realType !== 'videoMessage') {
                return m.reply("Solo puedo revelar fotos o videos de una sola vez.");
            }

            const stream = await downloadContentFromMessage(realMsg[realType], realType === 'imageMessage' ? 'image' : 'video');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }

            if (realType === 'imageMessage') {
                await conn.sendMessage(m.chat, { image: buffer, caption: '👁️ Mensaje revelado' }, { quoted: m });
            } else {
                await conn.sendMessage(m.chat, { video: buffer, caption: '👁️ Mensaje revelado' }, { quoted: m });
            }

            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

        } catch (e) {
            console.error(e);
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        }
    }
};

export default handler;
