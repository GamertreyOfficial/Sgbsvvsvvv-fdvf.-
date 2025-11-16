const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
require("dotenv").config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

// Grid config
const SIZE = 8;
const EMPTY = "⬜";
const PLAYER = "🍪";

// Player starting position
let player = { x: 0, y: 0 };

// Render grid as text
function renderGrid() {
  let grid = "";

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      grid += (player.x === x && player.y === y) ? PLAYER : EMPTY;
    }
    grid += "\n";
  }

  return grid;
}

// Movement function
function move(dx, dy) {
  const newX = player.x + dx;
  const newY = player.y + dy;

  // Keep inside grid
  if (newX >= 0 && newX < SIZE) player.x = newX;
  if (newY >= 0 && newY < SIZE) player.y = newY;
}

client.on("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (msg) => {
  if (msg.author.bot) return;

  if (msg.content === "!game") {
    player = { x: 0, y: 0 }; // reset

    // Buttons
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("up").setEmoji("⬆️").setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId("down").setEmoji("⬇️").setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId("left").setEmoji("⬅️").setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId("right").setEmoji("➡️").setStyle(ButtonStyle.Primary)
    );

    await msg.reply({
      content: renderGrid(),
      components: [row]
    });
  }
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;

  if (interaction.customId === "up") move(0, -1);
  if (interaction.customId === "down") move(0, 1);
  if (interaction.customId === "left") move(-1, 0);
  if (interaction.customId === "right") move(1, 0);

  await interaction.update({
    content: renderGrid(),
    components: interaction.message.components
  });
});

client.login(process.env.DISCORD_TOKEN);
