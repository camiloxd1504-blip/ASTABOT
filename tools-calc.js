const handler = {
    name: 'calc',
    alias: ['calcular', 'math'],
    category: 'tools',
    desc: 'Calculadora matemática',
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        if (!text) return m.reply("¡Escribe una operación! Ej: !calc 5 * 8 + 3");
        try {
            const resultado = Function('"use strict"; return (' + text + ')')();
            if (isNaN(resultado) || !isFinite(resultado)) return m.reply("❌ Operación inválida.");
            await m.reply(`🧮 *Calculadora*\n\n> *Operación:* ${text}\n> *Resultado:* ${resultado}`);
        } catch (e) {
            m.reply("❌ Operación inválida. Ej: !calc 5 * 8 + 3");
        }
    }
};

export default handler;
