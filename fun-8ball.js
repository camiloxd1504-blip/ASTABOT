import { config } from '../config.js';

const respuestas = [
    "🎱 *Sí, definitivamente.*",
    "🎱 *Las señales apuntan a que sí.*",
    "🎱 *Sin duda alguna.*",
    "🎱 *Puedes contar con ello.*",
    "🎱 *Outlook positivo.*",
    "🎱 *Pregunta de nuevo más tarde...*",
    "🎱 *No puedo predecirlo ahora.*",
    "🎱 *Mejor no decirte...*",
    "🎱 *Concéntrate y pregunta de nuevo.*",
    "🎱 *No cuentes con ello.*",
    "🎱 *Mi respuesta es no.*",
    "🎱 *Las perspectivas no son buenas.*",
    "🎱 *Muy dudoso.*",
    "🎱 *Ni de vaina bb 💅*",
    "🎱 *El universo dice que te calmes.*",
    "🎱 *Claramente sí, pero igual vas a ignorarlo.*",
    "🎱 *No, y deja de preguntar lo mismo.*",
    "🎱 *Las cartas dicen que estás en modo delulu.*"
];

const handler = {
    name: '8ball',
    alias: ['bola', 'ocho'],
    category: 'fun',
    desc: 'La bola mágica responde tus preguntas',
    run: async (conn, m, args, usedPrefix, commandName, text) => {
        if (!text) return m.reply("¡Hazme una pregunta! Ej: !8ball ¿me irá bien hoy?");
        const respuesta = respuestas[Math.floor(Math.random() * respuestas.length)];
        await conn.sendMessage(m.chat, {
            text: `*🎱 LA BOLA MÁGICA RESPONDE 🎱*\n\n> _"${text}"_\n\n${respuesta}`,
            mentions: [m.sender]
        }, { quoted: m });
    }
};

export default handler;
