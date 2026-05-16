require('dotenv').config();
const { Client, GatewayIntentBits, Collection, EmbedBuilder } = require('discord.js');
const Groq = require("groq-sdk");
const db = require("croxydb");
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const config = require('../config.json');

// Initialize Client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
    ]
});

// Database
client.db = db;

// Collections
client.commands = new Collection();
client.slashCommands = new Collection();
client.events = new Collection();

// AI Initialization (Groq)
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
client.ai = groq;

// Loaders
const loadEvents = () => {
    const eventsPath = path.join(__dirname, 'events');
    const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
    
    for (const file of eventFiles) {
        const event = require(path.join(eventsPath, file));
        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args, client));
        } else {
            client.on(event.name, (...args) => event.execute(...args, client));
        }
    }
    console.log(chalk.green('✓') + chalk.white(` ${eventFiles.length} Etkinlik yüklendi.`));
};

const loadCommands = () => {
    const foldersPath = path.join(__dirname, 'commands');
    const commandFolders = fs.readdirSync(foldersPath);

    for (const folder of commandFolders) {
        const commandsPath = path.join(foldersPath, folder);
        const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
        
        for (const file of commandFiles) {
            const command = require(path.join(commandsPath, file));
            if ('data' in command && 'execute' in command) {
                client.slashCommands.set(command.data.name, command);
            } else if ('name' in command) {
                client.commands.set(command.name, command);
            }
        }
    }
    console.log(chalk.green('✓') + chalk.white(` ${client.slashCommands.size} Slash ve ${client.commands.size} Prefix komutu yüklendi.`));
};

// Initialize
(async () => {
    console.log(chalk.cyan.bold('\n--- MonicaProject DISCORD BOT INFRASTRUCTURE ---\n'));
    loadEvents();
    loadCommands();
    
    if (!process.env.TOKEN || process.env.TOKEN === "YOUR_DISCORD_BOT_TOKEN") {
        console.log(chalk.red('⚠ Hata: .env dosyasında geçerli bir TOKEN bulunamadı!'));
    } else {
        await client.login(process.env.TOKEN).catch(err => {
            console.log(chalk.red('⚠ Hata: Bot girişi başarısız! ') + err.message);
        });
    }
})();

// Process Error Handling
process.on('unhandledRejection', error => {
    console.error(chalk.red('Unhandled promise rejection:'), error);
});

process.on('uncaughtException', error => {
    console.error(chalk.red('Uncaught exception:'), error);
});
