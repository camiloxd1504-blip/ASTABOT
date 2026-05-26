import { database } from '../database.js';

export const detectHandler = (conn) => {
    conn.ev.on('group-participants.update', async (anu) => {
        return;
        try {
            const id = anu.id;
            const dbChat = await database.getChat(id);
            if (dbChat && dbChat.detect === false) return;

            const metadata = await conn.groupMetadata(id).catch(() => null);
            if (!metadata) return;
            const participants = metadata.participants.map(p => p.id);

            for (const p of anu.participants) {
                let jid = typeof p === 'string' ? p : p.id || p.jid;
                const userNumber = jid.split('@')[0].split(':')[0];

                if (anu.action === 'promote') {}
                if (anu.action === 'demote') {}
            }
        } catch (e) {}
    });

    conn.ev.on('messages.upsert', async ({ messages }) => {
        const m = messages[0];
        if (!m.messageStubType) return;

        const id = m.key.remoteJid;
        const dbChat = await database.getChat(id);
        if (dbChat && dbChat.detect === false) return;

        const metadata = await conn.groupMetadata(id).catch(() => null);
        const participants = metadata ? metadata.participants.map(p => p.id) : [];

        const actor = m.key?.participant || m.participant || id;
        const actorNumber = actor.split('@')[0];

        const getStubText = (type, params) => {
            let txt = '';
            if (type == 21) {
            } else if (type == 22) {
            } else if (type == 23) {
            } else if (type == 24) {
            } else if (type == 25) {
            } else if (type == 26) {
            }
            return txt;
        };

        const responseText = getStubText(m.messageStubType, m.messageStubParameters);
        if (responseText) {
            await conn.sendMessage(id, { text: responseText, mentions: [...participants, actor] });
        }
    });
};