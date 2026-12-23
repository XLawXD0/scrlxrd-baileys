// scrlxrd-baileys mod helpers: native buttons, AI rich, channel/album, LID, full profile pic
export const buildNativeButtons = (text, buttons = [], footer = '') => ({
  text, footer,
  interactiveButtons: buttons.map(b => b.url
    ? { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: b.text, url: b.url }) }
    : b.copy
      ? { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: b.text, copy_code: b.copy }) }
      : { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: b.text, id: b.id || b.text, icon: b.icon || 'PROMOTION' }) })
});
// List message: one button, tap opens many choices (single_select)
export const buildListMessage = (text, buttonText, sections = [], footer = '') => ({
  text, footer,
  interactiveButtons: [{ name: 'single_select', buttonParamsJson: JSON.stringify({ title: buttonText || 'Pilih', sections }) }]
});

const relayInteractive = async (sock, jid, text, footer, buttons, opts = {}) => {
  const { generateWAMessageFromContent } = await import('./messages.js').catch(() => ({}));
  const { generateMessageIDV2 } = await import('./generics.js').catch(() => ({}));
  const content = { interactiveMessage: {
    body: { text }, footer: { text: footer || '' },
    header: { hasMediaAttachment: false },
    nativeFlowMessage: { messageParamsJson: '', buttons },
    ...(opts.quoted ? { contextInfo: { stanzaId: opts.quoted.key?.id, participant: opts.quoted.key?.participant || opts.quoted.key?.remoteJid, quotedMessage: opts.quoted.message } } : {})
  }};
  if (generateWAMessageFromContent && sock.relayMessage) {
    const msg = generateWAMessageFromContent(jid, content, { messageId: generateMessageIDV2 ? generateMessageIDV2(sock.user?.id) : undefined, userJid: sock.user?.id });
    await sock.relayMessage(jid, msg.message, { messageId: msg.key.id, additionalNodes: [{ tag: 'biz', attrs: {}, content: [{ tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }] }] }] });
    return msg;
  }
  return sock.sendMessage(jid, { text, footer, interactiveButtons: buttons }, opts);
};
export const sendListMessage = async (sock, jid, text, buttonText, sections, footer, opts) =>
  relayInteractive(sock, jid, text, footer, buildListMessage(text, buttonText, sections, footer).interactiveButtons, opts);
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
// Resolve a LID sender to phone JID using message key alt fields / map.
export const resolveLid = (jid, keyOrMap = {}) => {
  if (!isLidJid(jid)) return jid;
  const alt = keyOrMap.participantAlt || keyOrMap.remoteJidAlt || keyOrMap[jid] || '';
  return typeof alt === 'string' && alt.endsWith('@s.whatsapp.net') ? alt : jid;
};
// Display name: never raw LID digits.
export const displayName = (pushName, jid, fallback = 'Kak') =>
  pushName || (isLidJid(jid) ? fallback : String(jid || '').split('@')[0] || fallback);
export const channelJid = id => `${String(id).replace(/@newsletter$/, '')}@newsletter`;
export const buildAlbum = (items = [], caption = '') => ({ album: items, caption });
export const fullProfilePic = async (sock, jid) => sock.profilePictureUrl(jid, 'image');
export const sendNativeButtons = async (sock, jid, text, buttons, footer, opts) =>
  relayInteractive(sock, jid, text, footer, buildNativeButtons(text, buttons, footer).interactiveButtons, opts);
export const sendAiRich = async (sock, jid, text, opts = {}) =>
  sock.sendMessage(jid, buildAiRich(text, opts), opts.quoted ? { quoted: opts.quoted } : {});
// --- AI rich HTML (airich) ---
// Template verification constants from a captured Meta AI rich response.
const AIRICH_SIGNATURE = 'TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LVZlcmlmaWNhdGlvblNpZ25hdHVyZS5NZXRhZGF0YeN55YRyad2+ZA==';
const AIRICH_CERT_CHAIN = [
  'TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LUNlcnRpZmljYXRlQ2hhaW4uTWV0YWRhdGEOvtJr968bbpKdZreOTwkk9aPN++XPE60RfuzNLkXXc7LE8BOkJOWRpo2oNXaRJ3uCNJ43HY3A+oetnvHSfcxWqmvvTSrBOI5V1NOD6RMsZ/st1XVPUx83AGps1l5jYBOYzqMNy6un2tToJ2Bt9bXRo29tWLZTu8m7TNY/hISwVpVc5tjSet5U7btPN+dMIx2UvykB1jcbWGsdklheeuz8RXSStNXzeaGvsf1lpZ/ugLE4b2BdmlRNKrY6zLE4qFtRYQoS7axOyQX+4QUyN2m9bfm7urQmn+QRSXJwMO7X5kAJJLbkVGJFt9Pm9VXPwQVrK2aaqiXlpusj+7DfDw00OULmYMmZDTqXM0nUVLxj13z0LhMQoQhhNG8utdUn4uKOFceliTZ/xiP+A54GnX9620641bqw3ctfh9NNXPsTEK8hAUD7FDqUhVntHmoEYYEHq8X1tHHZYP49/f2iezTiE8AUaoZo42/jIWQIKohOGNUib2hEqMkW8NsR8vPihvNuqPc0zKZcl6359YFQdjiiW8kCRD/rsDOr9v1eYLFZKYloFyzFqEgj+jcG/V47elOjShJ5CCPwatXwP6HIloVwtgygFsnOFmCg6Ojoivfoz8Nw1qxFwg5OU2cq/1WbWNELKnaFg4eUWCAIJ/3ZIJsEPkgemZxGhE+hdiNn9dkQYBJs1kx2BxdIkJmQ9vJSKkrMz6lTxZM3IJ9mhmKS6zYdU1ppeAao0/ayte997DQParb/AHLN79g0iW1ad0z8ir5jAl0q3a+UZPTSa4YiSqC2PZ/gfxG5wvL2mKmeKowG0RXjmEp5iNxrni+T/HRLZOoH7y0DQ24nMCPg',
  'TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LUNlcnRpZmljYXRlQ2hhaW4uTWV0YWRhdGHsL0Ccm0ELINFZ2IaBhKaeWnVuh0o6nZLCioCn9xpSADzwIS5VCWO+1eVXT2atJOyf7FYlpB0/JA3Us+aQtekuIkHu/zBXijORZ4ClF4+sF3cSTNg6gY/+6iwLK/zs3bMg+GeJrcI65vXfs95Shxlb2Rd5GRT2/2yBmR6Zkf5QwMJuptUHWtM26WY7/xlkEKGFYDZVqOSylusiOzSALa815zC6dCiHoJNLBEKMlaZZQOk57/+OYoU5zzTaEgLhyvNFHSyAlyLQ3SGFtVHAaJZHSmmSPyJowCOB+92Gkk6SWVMsk6FbU8QJWFtlhzV/W/gZ7WzUlS/AKgN0th9/cq20ToFkW7X9c+rtYavufmuieqFhXgaMD8AGsoN9QC/HzNC9D1nydPfFYEUr9BHVy2nF5gM58Y59r2rT8p5LPARIkUp8g+5DLhyW0tdZFZ1305o4AHCayZnp5rjcU2Xi/c1Qf/djBGakmijlMs4aMzKJYD0c4Q8jdI7sNyd876K2wRD+L6KeD2QB3PtCS4P7BWAl5gh5CJ6ZBrwcaKXZqcSjEwm52MqVCgYZdapAaNYUy/QndttjLOG0wxxwuX1hIhMjPnIKZR1kwnqD5EqlHpilrnojRZvjVGN4zEKmilS8rNstt4HHs/D849W+Q6LRVWiWMs0cT2IugrX+Skxd8En7Gq52UEmuVBrSTpN+UpIu20NsVb9lsvuYh3XO441606tOEY2eKcZJdTtqrOTNqbbTk0zVn1yhbOCvmfctBNDhTwaC5QMi0P9wjU5XI9SBtkdQLizc5oqpoiHeqgb8+aJHVLcbgIJ/KLZKtRWFDfzRNM02Csx4etUUapVd2NA/L0oMs/O5T9sVj9FBJ7q99GWr3PVmxJb36mHZLXC4k1gGN9swE0LtzYsUdT5tUo9ri/hS3W/SM+F1p4Kh4QIgRcG3ciIHGN44bnDh3HDCz0fDnzKYw0bclMxZPctEyJ5gEOPF6OAkjD9dEaRGq/tEPf1k9Aub+v2dEjnfrYWAm4E5Zfhs2Xh0CT0k+SzhgKd0K/46ChJ20G5+blwpIvahvTVS68+aVIX6CwXs4tcVx6FnmVsMOOkIasfaqQLZYbNBkuLoZnQAq4j8yRekrQ=='
];
const airichUuid = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    }));
/**
 * Build an AI rich HTML message (airich): richResponseMessage carrying a
 * unifiedResponse whose sections render raw HTML in the AI response view.
 * opts: { text, trustedSources, botJid, responseId, botResponseId }
 */
const buildAiRichHtml = (html, opts = {}) => ({
  messageContextInfo: {
    deviceListMetadata: {},
    deviceListMetadataVersion: 2,
    botMetadata: {
      messageDisclaimerText: opts.disclaimer || '',
      botResponseId: opts.botResponseId || airichUuid(),
      verificationMetadata: {
        proofs: [{ version: 1, useCase: 1, signature: AIRICH_SIGNATURE, certificateChain: AIRICH_CERT_CHAIN }]
      }
    }
  },
  botForwardedMessage: {
    message: {
      richResponseMessage: {
        messageType: 1,
        submessages: [{ messageType: 2, messageText: opts.text || '' }],
        unifiedResponse: {
          data: Buffer.from(JSON.stringify({
            response_id: opts.responseId || airichUuid(),
            sections: [{
              view_model: {
                primitive: {
                  __typename: 'GenAIaeacdsnwHtmlPrimitive',
                  payload: String(html),
                  trusted_sources: opts.trustedSources || ['nixel.dev']
                },
                __typename: 'GenAISingleLayoutViewModel'
              }
            }]
          })).toString('base64')
        },
        contextInfo: {
          forwardingScore: 1,
          isForwarded: true,
          forwardedAiBotMessageInfo: { botJid: opts.botJid || '867051314767696@bot' },
          forwardOrigin: 4
        }
      }
    }
  }
});
export { buildAiRichHtml };
export const sendAiRichHtml = async (sock, jid, html, opts = {}) =>
  sock.relayMessage(jid, buildAiRichHtml(html, opts), {});

// --- Side-by-side buttons (2 buttons horizontal) ---
// Technique from a working bot script: interactiveMessage nativeFlow with
// location header media, limited_time_offer message params, an empty first
// button, and quick_reply buttons carrying icon:'PROMOTION'. WhatsApp
// renders that pair in one horizontal row (owner | pilih menu style),
// unlike plain quick_reply which stacks vertically.
export const buildSideButtons = (text, buttons = [], footer = '', opts = {}) => ({
  interactiveMessage: {
    body: { text },
    footer: { text: footer || '' },
    header: {
      title: opts.title || '',
      subtitle: opts.subtitle || footer || '',
      hasMediaAttachment: true,
      locationMessage: {
        ...(opts.jpegThumbnail ? { jpegThumbnail: opts.jpegThumbnail } : {}),
        address: footer || ''
      }
    },
    nativeFlowMessage: {
      messageParamsJson: JSON.stringify({
        limited_time_offer: {
          text: footer || 'ScrLxrd-MD',
          url: 'lah',
          copy_code: String(footer || 'scrlxrd').slice(0, 10),
          expiration_time: Date.now() + 86400000
        }
      }),
      buttons: [
        { name: '', buttonParamsJson: '{}' },
        ...buttons.map(b => b.sections
          ? { name: 'single_select', buttonParamsJson: JSON.stringify({ title: b.text, sections: b.sections, icon: 'PROMOTION' }) }
          : { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: b.text, id: b.id || b.text, icon: 'PROMOTION' }) })
      ]
    },
    ...(opts.quoted ? { contextInfo: { stanzaId: opts.quoted.key?.id, participant: opts.quoted.key?.participant || opts.quoted.key?.remoteJid, quotedMessage: opts.quoted.message } } : {})
  }
});
export const sendSideButtons = async (sock, jid, text, buttons, footer, opts = {}) => {
  const { generateWAMessageFromContent } = await import('./messages.js').catch(() => ({}));
  const { generateMessageIDV2 } = await import('./generics.js').catch(() => ({}));
  const content = buildSideButtons(text, buttons, footer, opts);
  if (opts.image) {
    const { prepareWAMessageMedia } = await import('./messages.js').catch(() => ({}));
    if (prepareWAMessageMedia) {
      const media = await prepareWAMessageMedia({ image: opts.image }, { upload: sock.waUploadToServer });
      delete content.interactiveMessage.header.locationMessage;
      Object.assign(content.interactiveMessage.header, media);
    }
  }
  if (generateWAMessageFromContent && sock.relayMessage) {
    const msg = generateWAMessageFromContent(jid, content, { messageId: generateMessageIDV2 ? generateMessageIDV2(sock.user?.id) : undefined, userJid: sock.user?.id });
    await sock.relayMessage(jid, msg.message, { messageId: msg.key.id, additionalNodes: [{ tag: 'biz', attrs: {}, content: [{ tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }] }] }] });
    return msg;
  }
  return sock.relayMessage(jid, content, {});
};
