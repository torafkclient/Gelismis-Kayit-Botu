const { Events, EmbedBuilder } = require('discord.js');
const config = require('../../config.json');

module.exports = {
    name: Events.VoiceStateUpdate,
    async execute(oldState, newState, client) {
        // Detect only when user JOINS a voice channel (oldState.channelId was null or different)
        if (newState.channelId && oldState.channelId !== newState.channelId) {
            const member = newState.member;
            if (!member || member.user.bot) return;

            // Check if user has the unregistered role
            const unregRoleId = config.roles.unregistered;
            const hasUnregRole = member.roles.cache.has(unregRoleId);

            if (hasUnregRole) {
                const logChannel = client.channels.cache.get(config.channels.log);
                const teyitVoiceId = config.channels.teyit_voice;

                // If they joined the specific teyit voice channel
                if (newState.channelId === teyitVoiceId) {
                    if (logChannel) {
                        let aiAlert = "Bir kayıtsız üye teyit kanalına giriş yaptı.";
                        try {
                            const prompt = `${member.user.username} isimli kayıtsız kullanıcı teyit ses kanalına girdi. Yetkilileri bilgilendirmek için kısa ve dikkat çekici bir uyarı mesajı yaz (Türkçe).`;
                            const result = await client.ai.chat.completions.create({
                                messages: [{ role: 'user', content: prompt }],
                                model: config.settings.ai_model,
                            });
                            aiAlert = result.choices[0].message.content;
                        } catch (e) {}

                        const embed = new EmbedBuilder()
                            .setColor(config.colors.error)
                            .setTitle('🔔 Kayıtsız Üye Seste!')
                            .setDescription(`${member} kullanıcısı <#${newState.channelId}> kanalına giriş yaptı.`)
                            .addFields({ name: 'AI Notu', value: aiAlert })
                            .setTimestamp();

                        logChannel.send({ content: `<@&${config.roles.staff}>`, embeds: [embed] });
                    }
                }
            }
        }
    },
};
