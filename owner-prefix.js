import fs from 'fs';
import path from 'path';
import { config } from '../config.js';

const jsonDir = path.resolve('./jsons');
const prefixPath = path.join(jsonDir, 'prefix.json');

const forbiddenPrefixes = ['*', '_', '~', '`', '>', '|'];

const prefixCommand = {
    name: 'setprefix',
    alias: ['prefix', 'prefijo'],
    category: 'owner',
    desc: 'Establece un prefijo único para el bot.',
    isOwner: true,

    run: async (conn, m, args, usedPrefix, commandName, text) => {
        try {
            if (fs.existsSync(prefixPath)) {
                const current = JSON.parse(fs.readFileSync(prefixPath, 'utf-8'));
                if (current.selected) {
                    return m.reply(`*${config.visuals.emoji2}* Ya hay un prefijo establecido: \`${current.selected}\`\n\n> Usa *${usedPrefix}resetprefix* para resetear.`);
                }
            }

            if (!fs.existsSync(jsonDir)) fs.mkdirSync(jsonDir, { recursive: true });

            const bodyParts = (m.message?.conversation || m.message?.extendedTextMessage?.text || '').trim().split(/ +/);
            const newPrefix = bodyParts.slice(1).join(' ');

            if (!newPrefix) return m.reply(`*${config.visuals.emoji2}* Escribe el prefijo. Ej: !setprefix ♡`);

            if (forbiddenPrefixes.includes(newPrefix)) {
                return m.reply(`*${config.visuals.emoji2}* El prefijo \`${newPrefix}\` no está permitido porque WhatsApp lo usa para formatear texto.\n\n> Usa símbolos como: ♡ ✿ ❀ ☆ ! # . / $`);
            }

            fs.writeFileSync(prefixPath, JSON.stringify({ selected: newPrefix }, null, 2));
            await m.reply(`*${config.visuals.emoji3}* Prefijo establecido: \`${newPrefix}\``);

        } catch (e) {
            m.reply(`*${config.visuals.emoji2}* Error al configurar.`);
        }
    }
};

export default prefixCommand;
