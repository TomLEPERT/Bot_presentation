require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Events,
  ThreadAutoArchiveDuration
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages
  ]
});

const PRESENTATION_CHANNEL_ID = process.env.PRESENTATION_CHANNEL_ID;

function cleanName(name) {
  return name
    .replace(/[^\p{L}\p{N}\s._-]/gu, "")
    .trim()
    .slice(0, 70) || "nouveau membre";
}

client.once(Events.ClientReady, () => {
  console.log(`Connecté en tant que ${client.user.tag}`);
});

client.on(Events.MessageCreate, async (message) => {
  try {
    // Ignore les bots
    if (message.author.bot) return;

    // Vérifie que le message vient bien du salon présentation
    if (message.channelId !== PRESENTATION_CHANNEL_ID) return;

    // Évite de recréer un fil si le message en a déjà un
    if (message.hasThread) return;

    const username =
      message.member?.displayName ||
      message.author.globalName ||
      message.author.username;

    const threadName = `bienvenue ${cleanName(username)}`;

    const thread = await message.startThread({
      name: threadName,
      autoArchiveDuration: ThreadAutoArchiveDuration.OneWeek,
      reason: "Fil automatique de présentation"
    });

    await thread.send(`Bienvenue ${message.author} !`);
  } catch (error) {
    console.error("Erreur lors de la création du fil :", error);
  }
});

client.login(process.env.DISCORD_TOKEN);