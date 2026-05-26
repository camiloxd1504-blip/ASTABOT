import { config } from '../config.js';
import fs from 'fs-extra';
import path from 'path';

const pingCommand = {
    name: 'ping',
    alias: ['p', 'speed', 'latencia'],
    category: 'main',
    desc: 'Muestra la velocidad de respuesta del bot y su estado actual.',

    run: async (conn, m) => {
        try {
            const start = Date.now();

            const pingMsg = await conn.sendMessage(m.chat, { 
                text: `*${config.visuals.emoji2}* \`Verificando conexión...\`` 
            }, { quoted: m });

            const end = Date.now();
            const latencia = end - start;

            const botNumber = conn.user.id.split(':')[0].replace(/\D/g, '');
            const subPath = path.resolve(`./sesiones_subbots/${botNumber}/settings.json`);
            const moodPath = path.resolve(`./sesiones_moods/${botNumber}/settings.json`);

            let displayShortName = config.botName;
            try {
                const _bcPath = process.cwd() + '/jsons/botconfig.json';
                if (fs.existsSync(_bcPath)) {
                    const _bc = JSON.parse(fs.readFileSync(_bcPath));
                    if (_bc.botName) displayShortName = _bc.botName;
                }
            } catch(e){}
            if (await fs.pathExists(subPath)) {
                const localData = await fs.readJson(subPath);
                if (localData.shortName) displayShortName = localData.shortName;
            } else if (await fs.pathExists(moodPath)) {
                const localData = await fs.readJson(moodPath);
                if (localData.shortName) displayShortName = localData.shortName;
            }

            // Memoria
            const mem = process.memoryUsage();
            const mbUsed = (mem.heapUsed / 1024 / 1024).toFixed(1);
            const uptime = process.uptime();
            const h = Math.floor(uptime / 3600);
            const min = Math.floor((uptime % 3600) / 60);
            const totalCmds = global.commands ? global.commands.size : 0;

            let warnings = [];
            try {
                const walStat = await fs.stat(path.join(process.cwd(), 'database.db-wal'));
                const walMb = (walStat.size / 1024 / 1024).toFixed(1);
                if (parseFloat(walMb) > 10) warnings.push('⚠️ WAL grande: ' + walMb + 'MB');
            } catch(e) {}
            try {
                const tmpFiles = (await fs.readdir(path.join(process.cwd(), 'tmp'))).length;
                if (tmpFiles > 20) warnings.push('⚠️ Tmp: ' + tmpFiles + ' archivos');
            } catch(e) {}
            const warningText = warnings.length > 0 ? '\n\n' + warnings.join('\n') : '';

            await conn.sendMessage(m.chat, {
                text: '*' + config.visuals.emoji3 + '* `' + displayShortName.toUpperCase() + ' PING` *' + config.visuals.emoji3 + '*\n\n*Velocidad:* ' + latencia + 'ms\n*Uptime:* ' + h + 'h ' + min + 'm\n*Memoria:* ' + mbUsed + 'MB\n*Comandos:* ' + totalCmds + '\n*Estado:* ✅ Online' + warningText,
                edit: pingMsg.key
            });

        } catch (err) {
            console.error(err);
        }
    }
};

export default pingCommand;