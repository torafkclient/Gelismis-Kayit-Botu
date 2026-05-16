const { Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder } = require('discord.js');
const config = require('../../config.json');

module.exports = {
    name: Events.GuildMemberAdd,
    async execute(member, client) {
        const welcomeChannel = member.guild.channels.cache.get(config.channels.welcome);
        const unregRole = member.guild.roles.cache.get(config.roles.unregistered);

        // Add unregistered role
        if (unregRole) {
            await member.roles.add(unregRole).catch(() => {});
        }

        if (!welcomeChannel) return;

        // AI Welcome Analysis
        let aiAdvice = "Sunucumuza hoş geldin! Kayıt olmak için aşağıdaki butona tıklayabilirsin.";
        try {
            const prompt = `Yeni bir üye geldi: ${member.user.username}. Ona sunucu kurallarına uyması gerektiğini hatırlatan ve aşağıdaki "Kayıt Ol" BUTONUNA tıklayarak form doldurması gerektiğini söyleyen çok kısa, havalı bir hoş geldin mesajı yaz. 
            DİKKAT: Sadece Türkçe konuş, kesinlikle yabancı karakter veya farklı diller kullanma. Kesinlikle /kayit komutundan bahsetme, sadece butona yönlendir.`;
            const result = await client.ai.chat.completions.create({
                messages: [{ role: 'user', content: prompt }],
                model: config.settings.ai_model,
            });
            aiAdvice = result.choices[0].message.content;
        } catch (err) {
            console.error("AI Error on Member Join:", err);
        }

        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(`Hoş Geldin, ${member.user.username}! ✨`)
            .setDescription(`${aiAdvice}\n\n**Seninle beraber ${member.guild.memberCount} kişiyiz!**`)
            .setThumbnail(member.user.displayAvatarURL())
            .setImage('https://i.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHYxeXF6YXJ6YXJ6YXJ6YXJ6YXJ6YXJ6YXJ6YXJ6YXJ6YXJ6YXImZXA9djFfaW50ZXJuYWxfZ2lmX2J5X2lkJmN0PWc/3o7TKMGpxS7UzYvY08/giphy.gif') // placeholder welcome gif
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('kayit_ol_butonu')
                .setLabel('Kayıt Ol')
                .setEmoji('📝')
                .setStyle(1) // Primary
        );

        welcomeChannel.send({ content: `${member}`, embeds: [embed], components: [row] });
    },
};
