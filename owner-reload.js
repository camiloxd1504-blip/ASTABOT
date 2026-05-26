const handler = {
    name: 'reload',
    alias: ['recargar'],
    category: 'owner',
    desc: 'Recarga todos los comandos sin reiniciar el bot',
    isOwner: true,
    run: async (conn, m) => {
        try {
            await global.loadCommands();
            const total = global.commands.size;
            m.reply(`✅ Comandos recargados: *${total}* comandos cargados.`);
        } catch (e) {
            console.error(e);
            m.reply("❌ Error al recargar comandos.");
        }
    }
};

export default handler;
