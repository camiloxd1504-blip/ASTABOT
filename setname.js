import fs from 'fs-extra';
import path from 'path';

const configPath = path.join(process.cwd(), 'jsons', 'botconfig.json');

const handler = {
    name: 'setname',
    alias: ['nombre'],
    category: 'owner',
    desc: 'Cambia el nombre del bot en el menú',
    isOwner: true,
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        if (!text) return m.reply("¡Escribe un nombre! Ej: !setname Kazuma");
        try {
            if (!await fs.pathExists(configPath)) await fs.writeJson(configPath, {});
            const data = await fs.readJson(configPath);
            data.botName = text;
            await fs.writeJson(configPath, data);
        } catch (e) {
            return m.reply("Error al guardar: " + e.message);
        }
        try {
            await conn.updateProfileName(text);
        } catch (e) {}
        m.reply(`✅ Nombre cambiado a: *${text}*`);
    }
};
export default handler;
