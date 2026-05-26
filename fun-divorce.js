import { database } from '../database.js';

const handler = {
    name: 'divorce',
    alias: ['divorcio', 'divorciar'],
    category: 'fun',
    desc: 'Termina el matrimonio con tu pareja.',
    run: async (conn, m) => {
        try {
            const senderData = await database.getUser(m.sender);
            if (!senderData?.marry) return m.reply('No estas casado/a con nadie 💔');

            const conyugeJid = senderData.marry;
            const conyugeData = await database.getUser(conyugeJid);

            await database.saveUser(m.sender, { ...senderData, marry: null });
            if (conyugeData) await database.saveUser(conyugeJid, { ...conyugeData, marry: null });

            m.reply('💔 El matrimonio ha terminado. Ya eres libre.');

        } catch(e) {
            console.error(e);
            m.reply('Error al procesar el divorcio.');
        }
    }
};

export default handler;
