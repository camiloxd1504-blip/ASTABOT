const handler = {
    name: 'top',
    alias: [],
    category: 'fun',
    desc: 'Crea un top aleatorio de miembros. Ej: !top5 mejores del grupo',
    isGroup: true,
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        try {
            if (!text) return m.reply("¡Escribe el título! Ej: !top mejores del grupo");

            const numMatch = commandName.match(/\d+/);
            const cantidad = numMatch ? Math.min(parseInt(numMatch[0]), 20) : 5;

            const meta = await conn.groupMetadata(m.chat);
            const members = meta.participants.map(p => p.id);

            // Mezclar aleatoriamente
            const shuffled = members.sort(() => Math.random() - 0.5);
            const seleccionados = shuffled.slice(0, Math.min(cantidad, members.length));

            const emojis = ['🥇','🥈','🥉','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟',
                           '1️⃣1️⃣','1️⃣2️⃣','1️⃣3️⃣','1️⃣4️⃣','1️⃣5️⃣','1️⃣6️⃣','1️⃣7️⃣','1️⃣8️⃣','1️⃣9️⃣','2️⃣0️⃣'];

            let mensaje = `🏆 *TOP ${cantidad} ${text.toUpperCase()}* 🏆\n\n`;
            seleccionados.forEach((jid, i) => {
                const num = jid.split('@')[0].split(':')[0];
                mensaje += `${emojis[i]} @${num}\n`;
            });

            await conn.sendMessage(m.chat, {
                text: mensaje,
                mentions: seleccionados
            }, { quoted: m });

        } catch (e) {
            console.error(e);
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        }
    }
};

export default handler;
