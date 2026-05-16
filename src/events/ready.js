const { Events, REST, Routes } = require('discord.js');
const chalk = require('chalk');

module.exports = {
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        console.log(chalk.blue.bold(`\n[BOT] ${client.user.tag} olarak giriş yapıldı!`));
        console.log(chalk.blue(`[BOT] Sunucu Sayısı: ${client.guilds.cache.size}`));
        
        client.user.setActivity('Yapay Zeka Destekli Kayıt Sistemi', { type: 3 }); // Watching

        // Register Slash Commands
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
        const commands = client.slashCommands.map(c => c.data.toJSON());

        try {
            console.log(chalk.yellow(`[SLASH] ${commands.length} komut güncelleniyor...`));
            await rest.put(
                Routes.applicationCommands(client.user.id),
                { body: commands },
            );
            console.log(chalk.green(`[SLASH] Komutlar başarıyla yüklendi!`));
        } catch (error) {
            console.error(error);
        }
    },
};
