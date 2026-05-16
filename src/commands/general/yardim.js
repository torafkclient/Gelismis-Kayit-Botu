const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('yardim')
        .setDescription('Botun tüm komutlarını ve özelliklerini listeler.'),
    async execute(interaction, client) {
        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle('🚀 Gelişmiş MonicaProject Kayıt Botu - Yardım Menüsü')
            .setDescription('Aşağıda botun sahip olduğu tüm slash komutları ve özellikler kategorize edilmiştir.')
            .addFields(
                { 
                    name: '📝 Kayıt Komutları', 
                    value: '• `/kayit`: Manuel kayıt yapmanızı sağlar.\n• `/istatistik`: Kayıt sayılarını gösterir.\n• `/top-kayit`: En çok kayıt yapanları listeler.' 
                },
                { 
                    name: '🛡️ Yönetim Komutları', 
                    value: '• `/kayit-kur`: Butonlu kayıt sistemini mesaj olarak gönderir.\n• `/ping`: Botun gecikme sürelerini gösterir.' 
                },
                { 
                    name: '✨ Öne Çıkan Özellikler', 
                    value: '• **Butonlu Kayıt:** Üyeler buton ve modal (form) ile başvurur.\n• **MonicaProject Hoş Geldin:** Kayıt sonrası MonicaProject özel mesaj yazar.\n• **Ses Bildirimi:** Kayıtsız biri sese girince yetkiliyi uyarır.\n• **Hızlı Onay:** Yetkililer tek tıkla (Erkek/Kadın) onay verir.' 
                }
            )
            .setThumbnail(client.user.displayAvatarURL())
            .setFooter({ text: 'MonicaProject Gücü ile 🤖' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
