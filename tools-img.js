import { config } from '../config.js';
import axios from 'axios';

const imgCommand = {
    name: 'img',
    alias: ['imagen', 'imgg'],
    category: 'descargas',
    desc: 'Busca imágenes. Ej: !img5 gatos = manda 5 imágenes',

    run: async (conn, m, args, usedPrefix, commandName, text) => {
        if (!text) return m.reply(`*${config.visuals.emoji2}* Ingresa un texto. Ej: !img gatos o !img5 gatos`);

        const numMatch = commandName.match(/\d+/);
        const cantidad = numMatch ? Math.min(parseInt(numMatch[0]), 10) : 1;

        await conn.sendMessage(m.chat, { react: { text: '⌛', key: m.key } });

        const apiUrl = 'https://rest.kazuma.giize.com';
        const apiKey = 'kzm-OAiJOEWc-dRXYVXtW';

        try {
            const response = await axios.get(`${apiUrl}/api/search/pinterest?query=${encodeURIComponent(text)}&apiKey=${apiKey}`);
            const res = response.data;

            if (!res.status || !res.data || res.data.length === 0) {
                await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
                return m.reply('No se encontraron resultados.');
            }

            const shuffled = res.data.sort(() => Math.random() - 0.5);
            const seleccionadas = shuffled.slice(0, Math.min(cantidad, shuffled.length));

            await Promise.all(seleccionadas.map((img, i) =>
                conn.sendMessage(m.chat, {
                    image: { url: img.image_url },
                    caption: i === 0 ? `*${config.visuals.emoji3}* ${text}` : ''
                }, { quoted: m })
            ));

            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

        } catch (e) {
            await conn.sendMessage(m.chat, { react: { text: '✖️', key: m.key } });
            m.reply(`*${config.visuals.emoji2}* Error al conectar con la API.`);
        }
    }
};

export default imgCommand;
