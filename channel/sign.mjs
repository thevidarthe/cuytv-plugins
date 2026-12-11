import { createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const [action, inputPath, keyPath, outputPath] = process.argv.slice(2);
if (!["sign", "verify"].includes(action) || !inputPath || !keyPath || (action === "sign" && !outputPath)) {
    throw new Error("Uso: node channel/sign.mjs sign <fuente.json> <privada.pem> <salida.json> [publica.der] | verify <indice.json> <publica.der>");
}

if (action === "verify") {
    const envelope = JSON.parse(await readFile(inputPath, "utf8"));
    const bytes = Buffer.from(envelope.payload, "base64");
    const signature = Buffer.from(envelope.signature, "base64");
    const der = await readFile(keyPath);
    const key = createPublicKey({ key: der, format: "der", type: "spki" });
    if (!verify("sha256", bytes, key, signature)) throw new Error("Firma inválida");
    validate(JSON.parse(bytes));
    console.log("Índice válido");
} else {
    const payload = await readFile(inputPath);
    validate(JSON.parse(payload));
    const privateKey = createPrivateKey(await readFile(keyPath));
    if (privateKey.asymmetricKeyType !== "ec") throw new Error("Se requiere una clave EC");
    const signature = sign("sha256", payload, privateKey);
    await writeFile(outputPath, JSON.stringify({
        payload: payload.toString("base64"),
        signature: signature.toString("base64")
    }) + "\n");
    const publicPath = process.argv[6];
    if (publicPath) {
        await writeFile(publicPath, createPublicKey(privateKey).export({ format: "der", type: "spki" }));
    }
}

function validate(channel) {
    const allowed = new Map([
        ["cuytv-plugin-archive", "archiveVideo"],
        ["cuytv-plugin-archive-audio", "archiveAudio"],
        ["cuytv-plugin-own-server", "ownServer"],
        ["cuytv-plugin-resolver", "resolver"],
        ["cuytv-plugin-biblia-audio", "bibleAudio"],
        ["cuytv-plugin-radio-publica", "publicRadio"],
        ["cuytv-plugin-vampi-tv", "vampiTv"],
        ["cuytv-plugin-premium-tv", "premiumTv"],
        ["cuytv-plugin-tv-publica", "publicTelevision"],
        ["cuytv-plugin-documentales", "documentaries"],
        ["cuytv-plugin-audio-cultural", "cultureAudio"]
    ]);
    if (channel.apiVersion !== 35 || !Number.isSafeInteger(channel.revision) || channel.revision < 1 ||
        !Array.isArray(channel.plugins) || channel.plugins.length === 0 || channel.plugins.length > 1024) {
        throw new Error("Índice inválido");
    }

    const ids = new Set();
    const allowedLicenses = new Set(["CC0-1.0", "PDM-1.0", "CC-BY-4.0", "CC-BY-SA-4.0", "CC-BY-3.0", "CC-BY-SA-3.0"]);
    for (const plugin of channel.plugins) {
        const liveCatalog = (["liveCatalog", "worldBroadcast"].includes(plugin.kind) || (plugin.kind === "verpelis" && plugin.id === "cuytv-plugin-verpelis")) && /^cuytv-plugin-[a-z0-9-]{1,48}$/.test(plugin.id) && !allowed.has(plugin.id) && !!plugin.catalogSha256;
        if ((!liveCatalog && (!allowed.has(plugin.id) || plugin.kind !== allowed.get(plugin.id))) || ids.has(plugin.id) ||
            !/^(0|[1-9]\d{0,8})(\.(0|[1-9]\d{0,8})){2}$/.test(plugin.version) ||
            !plugin.name || typeof plugin.name !== "string" || plugin.name.length > 80 ||
            !plugin.description || typeof plugin.description !== "string" || plugin.description.length > 300) {
            throw new Error("Plugin inválido: " + plugin.id);
        }
        if (plugin.licenses !== undefined &&
            (!["archiveVideo", "archiveAudio", "bibleAudio", "documentaries", "cultureAudio"].includes(plugin.kind) || !Array.isArray(plugin.licenses) ||
            plugin.licenses.length === 0 || plugin.licenses.some(license => !allowedLicenses.has(license)))) {
            throw new Error("Licencias incompatibles: " + plugin.id);
        }
        if (plugin.catalogSha256 !== undefined &&
            (!["liveCatalog", "worldBroadcast", "verpelis", "bibleAudio", "publicRadio", "publicTelevision", "vampiTv", "premiumTv", "documentaries", "cultureAudio"].includes(plugin.kind) ||
                typeof plugin.catalogSha256 !== "string" || !/^[a-f0-9]{64}$/.test(plugin.catalogSha256))) {
            throw new Error("Huella de catálogo inválida: " + plugin.id);
        }
        if (plugin.aliases !== undefined && (!Array.isArray(plugin.aliases) || plugin.aliases.length > 8 ||
            plugin.aliases.some(alias => typeof alias !== "string" || alias.length < 1 || alias.length > 60))) {
            throw new Error("Alias inválidos: " + plugin.id);
        }
        ids.add(plugin.id);
    }
}
