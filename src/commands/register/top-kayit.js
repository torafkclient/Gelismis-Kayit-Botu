const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('top-kayit')
        .setDescription('En çok kayıt yapan yetkililerin listesini gösterir.'),
    async execute(interaction, client) {
        const allData = client.db.all();
        const stats = [];

        // Filter and sort registration data
        for (const key in allData) {
            if (key.startsWith('kayit_sayi_')) {
                const userId = key.replace('kayit_sayi_', '');
                stats.push({ id: userId, count: allData[key] });
            }
        }

        stats.sort((a, b) => b.count - a.count);
        const top10 = stats.slice(0, 10);

        if (top10.length === 0) {
            return interaction.reply({ content: 'Henüz kayıt verisi bulunmuyor!', ephemeral: true });
        }

        let description = "";
        top10.forEach((user, index) => {
            description += `**${index + 1}.** <@${user.id}> - \`${user.count}\` Kayıt\n`;
        });

        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle('🏆 En Çok Kayıt Yapanlar (Top 10)')
            .setDescription(description || "Veri yok.")
            .setTimestamp()
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() });

        await interaction.reply({ embeds: [embed] });
    },
};
