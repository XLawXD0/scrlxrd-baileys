# 💫 scrlxrd-baileys

*WhatsApp multi-device library for Node.js — Baileys fork with native buttons, AI rich responses, custom pairing codes, and more.*

![version](https://img.shields.io/badge/version-7.2.4--pro.1-blue) ![license](https://img.shields.io/badge/license-MIT-green) ![node](https://img.shields.io/badge/node-%3E%3D20-brightgreen) ![base](https://img.shields.io/badge/base-Baileys%207.2.4-red)

> [!IMPORTANT]
> This is a modified fork of [Baileys](https://github.com/WhiskeySockets/Baileys). Use at your own risk; WhatsApp may ban numbers that violate their Terms of Service.

> [!NOTE]
> Pairing code custom is supported via `requestPairingCode(number, 'CODECODE')`.

## ✨ Mod Features
- **Native buttons** — quick reply, CTA URL, CTA copy (`buildNativeButtons`, `sendNativeButtons`)
- **AI rich / airich + AI icon** — `buildAiRich`, `sendAiRich`, `withAiIcon`, plus **airich HTML** `buildAiRichHtml`/`sendAiRichHtml` (richResponseMessage + unifiedResponse `GenAIaeacdsnwHtmlPrimitive`, render HTML interaktif di tampilan AI)
- **Custom pairing codes** — `requestPairingCode(phone, customCode)`
- **Channel & album helpers** — `channelJid`, `buildAlbum`
- **LID helpers** — `isLidJid`, `lidToJid`
- **Full-size profile pictures** — `fullProfilePic(sock, jid)`

## 📦 Install
```bash
npm install github:XLawXD0/scrlxrd-baileys
```

## 🚀 Usage
```js
import makeWASocket, { sendNativeButtons, sendAiRich, sendAiRichHtml } from 'scrlxrd-baileys'
const sock = makeWASocket({ auth: state })
await sendNativeButtons(sock, jid, 'Halo!', [{ text: 'Menu', id: '.menu' }, { text: 'Website', url: 'https://example.com' }], 'ScrLxrd')
await sendAiRich(sock, jid, 'Jawaban AI dengan ikon AI ✨')
await sendAiRichHtml(sock, jid, '<h1>Halo</h1>', { text: 'Halo' }) // airich HTML
```

## 🐞 Found a Bug?
Open an issue in this repository.

## Contributors
- [XLawXD](https://github.com/XLawXD0) — mod author
- [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys) — upstream

## License
MIT
