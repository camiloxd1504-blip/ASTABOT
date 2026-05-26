import fs from 'fs-extra';
import path from 'path';

const botPath = path.join(process.cwd(), 'jsons', 'grupos_apagados.json');

const handler = {
    name: 'bot',
    alias: ['boton', 'botoff'],
    category: 'owner',
    desc: 'Enciende o apaga el bot en el grupo actual',
    isOwner: true,
    isGroup: true,
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        try {
            if (!await fs.pathExists(botPath)) await fs.writeJson(botPath, { apagados: [] });
            const data = await fs.readJson(botPath);
            if (!data.apagados) data.apagados = [];

            const accion = text?.toLowerCase().trim();

            if (accion === 'off') {
                if (!data.apagados.includes(m.chat)) {
                    data.apagados.push(m.chat);
                    await fs.writeJson(botPath, data);
                }
                return m.reply("🔴 Bot apagado en este grupo.");
            } else if (accion === 'on') {
                data.apagados = data.apagados.filter(id => id !== m.chat);
                await fs.writeJson(botPath, data);
                return m.reply("🟢 Bot encendido en este grupo.");
            } else {
                return m.reply("Usa: *!bot on* o *!bot off*");
            }
        } catch (e) {
            console.error(e);
            m.reply("Error al ejecutar el comando.");
        }
    }
};

export default handler;
