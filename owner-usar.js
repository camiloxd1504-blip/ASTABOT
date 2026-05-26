import fs from 'fs-extra';
import path from 'path';

const usarPath = path.join(process.cwd(), 'jsons', 'usuarios_permitidos.json');

const handler = {
    name: 'usar',
    alias: ['nousar'],
    category: 'owner',
    desc: 'Permite o revoca acceso al bot a usuarios específicos',
    isOwner: true,
    run: async (conn, m, args, usedPrefix, commandName) => {
        try {
            const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
            if (!mentioned.length) return m.reply("Menciona a un usuario. Ej: !usar @usuario");

            if (!await fs.pathExists(usarPath)) await fs.writeJson(usarPath, { permitidos: [] });
            const data = await fs.readJson(usarPath);
            if (!data.permitidos) data.permitidos = [];

            if (commandName === 'usar') {
                for (const jid of mentioned) {
                    if (!data.permitidos.includes(jid)) data.permitidos.push(jid);
                }
                await fs.writeJson(usarPath, data);
                return m.reply(`✅ Usuarios agregados a la lista blanca.`);
            } else {
                data.permitidos = data.permitidos.filter(j => !mentioned.includes(j));
                await fs.writeJson(usarPath, data);
                return m.reply(`❌ Usuarios removidos de la lista blanca.`);
            }
        } catch (e) {
            console.error(e);
            m.reply("Error al ejecutar el comando.");
        }
    }
};

export default handler;
