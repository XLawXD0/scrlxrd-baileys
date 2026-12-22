// scrlxrd-baileys mod helpers: native buttons, AI rich, channel/album, LID, full profile pic
export const buildNativeButtons = (text, buttons = [], footer = '') => ({
  text, footer,
  interactiveButtons: buttons.map(b => b.url
    ? { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: b.text, url: b.url }) }
    : b.copy
      ? { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: b.text, copy_code: b.copy }) }
      : { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: b.text, id: b.id || b.text }) })
});
export const buildAiRich = (text, opts = {}) => ({
  text,
  contextInfo: {
    isAiRichResponse: true,
    ...(opts.sources ? { aiRichResponseSources: opts.sources } : {})
  },
  aiRich: true
});
export const withAiIcon = (content = {}) => ({
  ...content,
  contextInfo: { ...(content.contextInfo || {}), isAiRichResponse: true }
});
export const isLidJid = jid => typeof jid === 'string' && jid.endsWith('@lid');
export const lidToJid = (lid, map = {}) => map[lid] || lid;
export const channelJid = id => `${String(id).replace(/@newsletter$/, '')}@newsletter`;
export const buildAlbum = (items = [], caption = '') => ({ album: items, caption });
export const fullProfilePic = async (sock, jid) => sock.profilePictureUrl(jid, 'image');
export const sendNativeButtons = async (sock, jid, text, buttons, footer, opts) =>
  sock.sendMessage(jid, buildNativeButtons(text, buttons, footer), opts);
export const sendAiRich = async (sock, jid, text, opts = {}) =>
  sock.sendMessage(jid, buildAiRich(text, opts), opts.quoted ? { quoted: opts.quoted } : {});
