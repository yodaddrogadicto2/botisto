require("dotenv").config();
const {
  Client, GatewayIntentBits, REST, Routes,
  SlashCommandBuilder, AttachmentBuilder,
} = require("discord.js");

const API = process.env.DEOBF_API ||
  "https://deobf-shitt-luraph-production.up.railway.app/SYEmKMBaglWNrTfx";
const KEY = process.env.DEOBF_KEY;
const TOKEN = process.env.DISCORD_TOKEN;
const GUILD_ID = process.env.GUILD_ID; // opcional: registro instantáneo
const MAX_WAIT_MS = 12 * 60 * 1000; // el token de Discord dura 15 min

if (!TOKEN || !KEY) {
  console.error("Falta DISCORD_TOKEN o DEOBF_KEY en el .env");
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function deobfuscate(script) {
  let r = await fetch(`${API}/api/deobfuscate`, {
    method: "POST",
    headers: { "X-API-Key": KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ script }),
  });
  let data = await r.json();
  const start = Date.now();
  while (data.status === "queued" || data.status === "running") {
    if (Date.now() - start > MAX_WAIT_MS) throw new Error("Tardó demasiado");
    await sleep(5000);
    data = await (
      await fetch(`${API}/api/jobs/${data.id}`, { headers: { "X-API-Key": KEY } })
    ).json();
  }
  if (!data.success) throw new Error(data.error || "No se pudo deobfuscar");
  return data.output;
}

const command = new SlashCommandBuilder()
  .setName("deobf")
  .setDescription("Deobfusca un script Lua")
  .addAttachmentOption((o) =>
    o.setName("archivo").setDescription("Archivo .lua / .txt"))
  .addStringOption((o) =>
    o.setName("script").setDescription("O pega el script aquí"));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("clientReady", async () => {
  const rest = new REST({ version: "10" }).setToken(TOKEN);
  const body = [command.toJSON()];
  try {
    if (GUILD_ID) {
      await rest.put(Routes.applicationGuildCommands(client.user.id, GUILD_ID), { body });
    } else {
      await rest.put(Routes.applicationCommands(client.user.id), { body });
    }
    console.log(`✅ Bot listo como ${client.user.tag} | /deobf registrado`);
  } catch (e) {
    console.error("Error registrando comandos:", e);
  }
});

client.on("interactionCreate", async (i) => {
  if (!i.isChatInputCommand() || i.commandName !== "deobf") return;
  await i.deferReply();
  try {
    const file = i.options.getAttachment("archivo");
    let script = i.options.getString("script");

    if (file) {
      if (file.size > 8 * 1024 * 1024) return i.editReply("❌ Archivo muy grande (máx 8MB).");
      script = await (await fetch(file.url)).text();
    }
    if (!script) return i.editReply("❌ Pasa un `archivo` o un `script`.");

    await i.editReply("⏳ Deobfuscando...");
    const output = await deobfuscate(script);
    const att = new AttachmentBuilder(Buffer.from(output, "utf8"), { name: "deobf.lua" });
    await i.editReply({ content: "✅ Listo", files: [att] });
  } catch (e) {
    console.error(e);
    await i.editReply(`❌ Error: ${e.message}`).catch(() => {});
  }
});

process.on("unhandledRejection", (e) => console.error("unhandledRejection:", e));
process.on("uncaughtException", (e) => console.error("uncaughtException:", e));

client.login(TOKEN);
