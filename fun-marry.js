import { config } from '../config.js';
import { database } from '../database.js';

if (!global.marriageProposals) global.marriageProposals = new Map();

const handler = {
    name: 'marry',
    alias: ['casar', 'proponer'],
    category: 'fun',
    desc: 'Propone matrimonio a un usuario.',
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        try {
            const targetJid = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
            if (!targetJid) return m.reply('Menciona a alguien para proponerle matrimonio.');

            const senderNum = m.sender.split('@')[0].split(':')[0];
            const targetNum = targetJid.split('@')[0].split(':')[0];

            if (targetJid === m.sender) return m.reply('No puedes casarte contigo mismo 💀');

            const senderData = await database.getUser(m.sender);
            const targetData = await database.getUser(targetJid);

            if (senderData?.marry) {
                const conyugeNum = senderData.marry.split('@')[0].split(':')[0];
                return await conn.sendMessage(m.chat, {
                    text: 'Ya estas casado/a con @' + conyugeNum + ' 💍\n> Divorciate primero si quieres casarte con alguien mas.',
                    mentions: [senderData.marry]
                }, { quoted: m });
            }

            if (targetData?.marry) return m.reply('Esa persona ya esta casada 💔');

            const { key } = await conn.sendMessage(m.chat, {
                text: '\u300e 💍 PROPUESTA DE MATRIMONIO 💍 \u300f\n\n' +
                      '✦━━━━━━━━━━━━━━━✦\n' +
                      '  @' + targetNum + '\n' +
                      '  Quieres casarte con\n' +
                      '  @' + senderNum + '?\n' +
                      '✦━━━━━━━━━━━━━━━✦\n\n' +
                      '> Responde este mensaje con *si* para aceptar 💌',
                mentions: [targetJid, m.sender]
            }, { quoted: m });

            global.marriageProposals.set(key.id, { from: m.sender, to: targetJid });
            setTimeout(() => global.marriageProposals.delete(key.id), 5 * 60 * 1000);

        } catch (e) {
            console.error(e);
            m.reply('Error al procesar el matrimonio.');
        }
    }
};

export default handler;
