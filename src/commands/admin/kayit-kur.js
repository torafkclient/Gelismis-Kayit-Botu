const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kayit-kur')
        .setDescription('Kayıt olma butonunu kanala gönderir.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction, client) {
        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(interaction.guild.name + ' Kayıt Sistemi')
            .setDescription('Sunucumuza hoş geldin! Kayıt olmak için aşağıdaki butona tıklayabilirsin.\n\n*Not: Yetkililerimiz en kısa sürede seninle ilgilenecektir.*')
            .setImage(interaction.guild.bannerURL({ size: 1024 }) || null)
            .setThumbnail(interaction.guild.iconURL())
            .setFooter({ text: 'Gelişmiş AI Kayıt Sistemi' });

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('kayit_ol_butonu')
                    .setLabel('Kayıt Ol')
                    .setEmoji('📝')
                    .setStyle(ButtonStyle.Primary),
            );

        await interaction.reply({ content: 'Kayıt sistemi başarıyla kuruldu!', flags: [64] }); // ephemeral flag
        const msg = await interaction.channel.send({ embeds: [embed], components: [row] });
        
        // Veritabanına kaydet (Her zaman en altta tutmak için)
        client.db.set(`son_kayit_mesaj_${interaction.channel.id}`, msg.id);
    },
};
