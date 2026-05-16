const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kayit')
        .setDescription('Kullanıcıyı sunucuya kaydeder.')
        .addUserOption(option => option.setName('kullanici').setDescription('Kaydedilecek kullanıcı').setRequired(true))
        .addStringOption(option => option.setName('isim').setDescription('Kullanıcının ismi').setRequired(true))
        .addIntegerOption(option => option.setName('yas').setDescription('Kullanıcının yaşı').setRequired(true))
        .addStringOption(option => 
            option.setName('cinsiyet')
            .setDescription('Kullanıcının cinsiyeti')
            .setRequired(true)
            .addChoices(
                { name: 'Erkek', value: 'male' },
                { name: 'Kadın', value: 'female' }
            )
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
    async execute(interaction, client) {
        const user = interaction.options.getUser('kullanici');
        const member = interaction.guild.members.cache.get(user.id);
        const name = interaction.options.getString('isim');
        const age = interaction.options.getInteger('yas');
        const gender = interaction.options.getString('cinsiyet');

        if (!member) return interaction.reply({ content: 'Kullanıcı bulunamadı!', ephemeral: true });

        // Voice Check
        if (config.settings.voice_required) {
            const staffVoice = interaction.member.voice.channel;
            const userVoice = member.voice.channel;

            if (!staffVoice || !userVoice || staffVoice.id !== userVoice.id) {
                return interaction.reply({ 
                    content: `❌ **Sesli Teyit Gerekli!**\nKayıt yapabilmek için hem sizin hem de kullanıcının aynı teyit kanalında (${config.channels.teyit_voice ? `<#${config.channels.teyit_voice}>` : 'Ses Kanalı'}) olmanız gerekmektedir.`, 
                    ephemeral: true 
                });
            }
        }

        // AI Verification Check (Optional: Generates a question if requested)
        // This is a logic step before actually giving roles
        
        // Update Nickname
        const newNickname = `${name} | ${age}`;
        await member.setNickname(newNickname).catch(() => {});

        // Roles
        const roleId = gender === 'male' ? config.roles.male : config.roles.female;
        const unregRole = config.roles.unregistered;

        try {
            if (roleId && interaction.guild.roles.cache.has(roleId)) await member.roles.add(roleId);
            if (unregRole && interaction.guild.roles.cache.has(unregRole)) await member.roles.remove(unregRole);
        } catch (e) {
            return interaction.reply({ content: 'Roller verilirken hata oluştu! Yetkilerimi kontrol edin.', ephemeral: true });
        }

        // AI Summary for Logs
        let aiLog = "Yapay zeka özeti hazırlanıyor...";
        try {
            const prompt = `Yeni bir kullanıcı kayıt oldu. İsim: ${name}, Yaş: ${age}, Cinsiyet: ${gender === 'male' ? 'Erkek' : 'Kadın'}. Bu kullanıcı için çok kısa ve yaratıcı bir hoş geldin mesajı yaz (Türkçe).`;
            const result = await client.ai.chat.completions.create({
                messages: [{ role: 'user', content: prompt }],
                model: config.settings.ai_model,
            });
            aiLog = result.choices[0].message.content;
        } catch (err) {
            aiLog = "Yapay zeka şu an meşgul.";
        }

        const embed = new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle('Kayıt Başarılı! ✅')
            .setDescription(`${user} kullanıcısı başarıyla kayıt edildi.`)
            .addFields(
                { name: 'İsim / Yaş', value: newNickname, inline: true },
                { name: 'Cinsiyet', value: gender === 'male' ? 'Erkek' : 'Kadın', inline: true },
                { name: 'Yetkili', value: `${interaction.user}`, inline: true }
            )
            .setThumbnail(user.displayAvatarURL())
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });

        // Database Statistics
        client.db.add(`kayit_sayi_${interaction.user.id}`, 1);
        const totalKayit = client.db.get(`kayit_sayi_${interaction.user.id}`);

        // Log to Channel
        const logChannel = interaction.guild.channels.cache.get(config.channels.log);
        if (logChannel) {
            const logEmbed = new EmbedBuilder()
                .setColor(config.colors.primary)
                .setTitle('Yeni Kayıt İşlemi')
                .addFields(
                    { name: 'Kullanıcı', value: `${user} (${user.id})` },
                    { name: 'Yetkili', value: `${interaction.user} (Toplam: ${totalKayit})` },
                    { name: 'AI Hoş Geldin Mesajı', value: aiLog }
                )
                .setTimestamp();
            logChannel.send({ embeds: [logEmbed] });
        }
    },
};
