const { Events, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const config = require('../../config.json');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        // --- SLASH COMMAND HANDLER ---
        if (interaction.isChatInputCommand()) {
            const command = client.slashCommands.get(interaction.commandName);
            if (!command) return;
            try {
                await command.execute(interaction, client);
            } catch (error) {
                console.error(error);
                await interaction.reply({ content: 'Hata oluştu!', flags: [MessageFlags.Ephemeral] });
            }
        }

        // --- BUTTON HANDLER ---
        if (interaction.isButton()) {
            // Kayıt Ol Butonu (Üye Tarafı)
            if (interaction.customId === 'kayit_ol_butonu') {
                const modal = new ModalBuilder()
                    .setCustomId('kayit_modal')
                    .setTitle('Kayıt Formu');

                const nameInput = new TextInputBuilder()
                    .setCustomId('modal_isim')
                    .setLabel('İsminiz')
                    .setPlaceholder('Örn: Ahmet')
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true);

                const ageInput = new TextInputBuilder()
                    .setCustomId('modal_yas')
                    .setLabel('Yaşınız')
                    .setPlaceholder('Örn: 20')
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true);

                modal.addComponents(new ActionRowBuilder().addComponents(nameInput), new ActionRowBuilder().addComponents(ageInput));
                await interaction.showModal(modal);
            }

            // Onay/Red Butonları (Yetkili Tarafı)
            if (interaction.customId.startsWith('onay_') || interaction.customId.startsWith('red_')) {
                if (!interaction.member.roles.cache.has(config.roles.staff)) {
                    return interaction.reply({ content: 'Bu işlem için yetkiniz yok!', flags: [MessageFlags.Ephemeral] });
                }

                // Hemen defer atıyoruz ki interaction zaman aşımına uğramasın
                await interaction.deferUpdate();

                const [action, gender, userId, name, age] = interaction.customId.split('_');
                const member = interaction.guild.members.cache.get(userId);
                
                if (action === 'red') {
                    if (member) member.send('Sunucuya kayıt başvurunuz yetkililer tarafından reddedildi.').catch(() => {});
                    return interaction.editReply({ content: `❌ <@${userId}> adlı kullanıcının başvurusu reddedildi.`, embeds: [], components: [] });
                }

                if (!member) return interaction.editReply({ content: 'Kullanıcı sunucudan ayrılmış!', embeds: [], components: [] });

                // Kayıt İşlemi
                const newNickname = `${name} | ${age}`;
                await member.setNickname(newNickname).catch(() => {});

                const roleId = gender === 'erkek' ? config.roles.male : config.roles.female;
                if (roleId) await member.roles.add(roleId).catch(() => {});
                if (config.roles.unregistered) await member.roles.remove(config.roles.unregistered).catch(() => {});

                // Stats
                client.db.add(`kayit_sayi_${interaction.user.id}`, 1);

                // AI Welcome (Async, beklemiyoruz ki yetkili bekletilmesin)
                let aiLog = "Sunucumuza hoş geldin!";
                client.ai.chat.completions.create({
                    messages: [{ role: 'user', content: `Yeni üye: ${name}, Yaş: ${age}, Cinsiyet: ${gender}. Sunucuya hoş geldin mesajı yaz. Sadece Türkçe konuş, yabancı karakter kullanma.` }],
                    model: config.settings.ai_model,
                }).then(result => {
                    aiLog = result.choices[0].message.content;
                    const welcomeChannel = interaction.guild.channels.cache.get(config.channels.welcome);
                    if (welcomeChannel) {
                        welcomeChannel.send({ content: `<@${userId}>`, embeds: [new EmbedBuilder().setColor(config.colors.success).setTitle('Hoş Geldin! ✨').setDescription(aiLog)] });
                    }
                }).catch(e => console.error("AI Error:", e));

                await interaction.editReply({ content: `✅ <@${userId}> başarıyla **${gender.toUpperCase()}** olarak kayıt edildi.`, embeds: [], components: [] });
            }
        }

        // --- MODAL HANDLER ---
        if (interaction.isModalSubmit()) {
            if (interaction.customId === 'kayit_modal') {
                const isim = interaction.fields.getTextInputValue('modal_isim');
                const yas = interaction.fields.getTextInputValue('modal_yas');

                const logChannel = interaction.guild.channels.cache.get(config.channels.log);
                if (!logChannel) return interaction.reply({ content: 'Log kanalı bulunamadı!', flags: [MessageFlags.Ephemeral] });

                const embed = new EmbedBuilder()
                    .setColor(config.colors.primary)
                    .setTitle('Yeni Kayıt Başvurusu 📩')
                    .addFields(
                        { name: 'Kullanıcı', value: `${interaction.user} (${interaction.user.id})` },
                        { name: 'İsim', value: isim, inline: true },
                        { name: 'Yaş', value: yas, inline: true }
                    )
                    .setTimestamp();

                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder().setCustomId(`onay_erkek_${interaction.user.id}_${isim}_${yas}`).setLabel('Erkek').setStyle(ButtonStyle.Success),
                        new ButtonBuilder().setCustomId(`onay_kadin_${interaction.user.id}_${isim}_${yas}`).setLabel('Kadın').setStyle(ButtonStyle.Primary),
                        new ButtonBuilder().setCustomId(`red_none_${interaction.user.id}`).setLabel('Reddet').setStyle(ButtonStyle.Danger)
                    );

                await logChannel.send({ content: `<@&${config.roles.staff}>`, embeds: [embed], components: [row] });
                await interaction.reply({ content: 'Başvurunuz yetkililere iletildi, lütfen bekleyin.', flags: [MessageFlags.Ephemeral] });
            }
        }
    },
};
