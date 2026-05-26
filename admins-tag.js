const handler = {
    name: 'tag',
    alias: ['everyone', 'all'],
    category: 'admins',
    desc: 'Menciona a todos en el grupo',
    isGroup: true,
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        try {
            const meta = await conn.groupMetadata(m.chat);
            const members = meta.participants.map(p => p.id);
            const mensaje = text || '👋';

            await conn.sendMessage(m.chat, {
                text: mensaje,
                mentions: members
            }, { quoted: m });

        } catch (e) {
            console.error(e);
            m.reply("Error al ejecutar el comando.");
        }
    }
};

export default handler;
