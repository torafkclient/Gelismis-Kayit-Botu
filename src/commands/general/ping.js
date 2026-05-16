const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Botun gecikme değerlerini gösterir.'),
    async execute(interaction, client) {
        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle('🏓 Pong!')
            .addFields(
                { name: 'Gecikme (Bot)', value: `${Date.now() - interaction.createdTimestamp}ms`, inline: true },
                { name: 'Gecikme (API)', value: `${Math.round(client.ws.ping)}ms`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
