const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('istatistik')
        .setDescription('Kayıt istatistiklerinizi gösterir.')
        .addUserOption(option => option.setName('kullanici').setDescription('İstatistiklerine bakılacak yetkili')),
    async execute(interaction, client) {
        const user = interaction.options.getUser('kullanici') || interaction.user;
        const count = client.db.get(`kayit_sayi_${user.id}`) || 0;

        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setAuthor({ name: user.username, iconURL: user.displayAvatarURL() })
            .setTitle('📊 Kayıt İstatistikleri')
            .setDescription(`${user} bugüne kadar toplam **${count}** kişiyi kayıt etti.`)
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
