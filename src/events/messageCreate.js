const { Events } = require('discord.js');
const config = require('../../config.json');

module.exports = {
    name: Events.MessageCreate,
    async execute(message, client) {
        if (message.author.bot) return;

        // AI Chat (Bot etiketlendiğinde veya kayıt kanalında)
        if (message.mentions.has(client.user) || (message.channel.id === config.channels.register)) {
            try {
                await message.channel.sendTyping();
                const prompt = `User ${message.author.username} says: ${message.content}\n\nYou are a helpful Discord registration assistant for a professional server. Answer briefly and politely in Turkish.`;
                const result = await client.ai.chat.completions.create({
                    messages: [{ role: 'user', content: prompt }],
                    model: config.settings.ai_model,
                });
                const text = result.choices[0].message.content;
                
                return message.reply(text);
            } catch (error) {
                console.error("AI Error:", error);
            }
        }
    },
};
