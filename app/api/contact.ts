import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';

// Fields arrive as untrusted JSON: any of them may be missing, null, a
// number, an array or an object. Everything is read through field().
type ContactPayload = Record<string, unknown>;

const FROM_ADDRESS = 'LocalFix <eshousha@localfix.now>';
const TO_ADDRESS = ['eshousha@localfix.now', 'shousha401@hotmail.com', 'localfix.now@outlook.com'];

/** A trimmed string when the value is a string; '' for anything else. */
function field(payload: ContactPayload, key: string): string {
  const value = payload[key];
  return typeof value === 'string' ? value.trim() : '';
}

function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// One plain email address: letters, digits and ._%+- before the @ (not
// starting with a dot), then dot-separated labels of letters, digits and
// hyphens, with at least one dot. Deliberately conservative ASCII.
const EMAIL_PATTERN = /[A-Za-z0-9_%+-][A-Za-z0-9._%+-]*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?/;

/**
 * The first plain email address inside the "Email or Phone" field, or
 * undefined. Visitors type things like "559-555-0100 / jane@shop.com" or
 * "Jane <jane@shop.com>"; sending that whole string as Reply-To makes the mail
 * service reject the message, so only the address itself is used.
 */
function extractEmail(contact: string): string | undefined {
  return contact.match(EMAIL_PATTERN)?.[0];
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY not configured');
    return res.status(500).json({ error: 'Email service not configured' });
  }

  // Created here, after the key check: the SDK throws when the key is missing,
  // which at module scope would make the message above unreachable.
  const resend = new Resend(process.env.RESEND_API_KEY);

  // A missing, null or non-object body becomes an empty payload, which then
  // fails name validation with the normal 400 instead of crashing. Vercel
  // parses the body lazily and throws on malformed JSON, so a throw counts as
  // a missing body.
  let body: unknown;
  try {
    body = req.body;
  } catch {
    body = undefined;
  }
  const payload: ContactPayload =
    body !== null && typeof body === 'object' && !Array.isArray(body) ? (body as ContactPayload) : {};

  // Only a non-empty STRING honeypot counts as filled in by a bot.
  const honeypot = payload.honeypot;
  if (typeof honeypot === 'string' && honeypot.length > 0) {
    // Logged so a real lead dropped here can still be noticed; nothing the
    // visitor typed goes into the log.
    console.warn('Contact form: hidden anti-spam field was filled; message dropped');
    return res.status(200).json({ ok: true });
  }

  const name = field(payload, 'name');
  const business = field(payload, 'business');
  const contact = field(payload, 'contact');
  const website = field(payload, 'website');
  const need = field(payload, 'need');
  const message = field(payload, 'message');

  if (!name || name.length < 2 || name.length > 100) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }

  if (!contact || contact.length < 5 || contact.length > 200) {
    return res.status(400).json({ error: 'Please enter an email address or phone number.' });
  }

  if (website.length > 200) {
    return res.status(400).json({ error: 'Website address is too long. Please keep it under 200 characters.' });
  }

  // The message is optional; only its length is limited.
  if (message.length > 2000) {
    return res.status(400).json({ error: 'Message is too long. Please keep it under 2,000 characters.' });
  }

  if (business && business.length > 150) {
    return res.status(400).json({ error: 'Business name is too long.' });
  }

  if (need && need.length > 100) {
    return res.status(400).json({ error: 'Selected service is too long.' });
  }

  const businessValue = business || 'Not provided';
  const websiteValue = website || 'Not provided';
  const needValue = need || 'Not selected';
  const messageValue = message || 'Not provided';
  const subject = `New Free Review Request — ${business || name}`;

  const submittedAt = new Date().toLocaleString('en-US', {
    timeZone: 'America/Los_Angeles',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1a1a1a;">
      <h2 style="color: #0F2A44; font-size: 20px; margin-bottom: 16px;">New free review request</h2>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 8px 0; color: #6B6256; width: 140px;">Name</td><td style="padding: 8px 0; font-weight: 500;">${escapeHtml(name)}</td></tr>
        <tr><td style="padding: 8px 0; color: #6B6256;">Business</td><td style="padding: 8px 0; font-weight: 500;">${escapeHtml(businessValue)}</td></tr>
        <tr><td style="padding: 8px 0; color: #6B6256;">Phone / Email</td><td style="padding: 8px 0; font-weight: 500;">${escapeHtml(contact)}</td></tr>
        <tr><td style="padding: 8px 0; color: #6B6256;">Website</td><td style="padding: 8px 0;">${escapeHtml(websiteValue)}</td></tr>
        <tr><td style="padding: 8px 0; color: #6B6256;">Needs</td><td style="padding: 8px 0;">${escapeHtml(needValue)}</td></tr>
        <tr><td style="padding: 8px 0; color: #6B6256; vertical-align: top;">Message</td><td style="padding: 8px 0; white-space: pre-wrap;">${escapeHtml(messageValue)}</td></tr>
      </table>
      <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #E8E2D6; color: #6B6256; font-size: 13px;">Submitted ${submittedAt} PT · From localfix.now</p>
    </div>
  `;

  const text = [
    'New free review request',
    '',
    `Name: ${name}`,
    `Business: ${businessValue}`,
    `Phone/Email: ${contact}`,
    `Website: ${websiteValue}`,
    `Needs: ${needValue}`,
    `Message: ${messageValue}`,
    '',
    `Submitted ${submittedAt} PT · From localfix.now`,
  ].join('\n');

  const replyTo = extractEmail(contact);

  try {
    const email = { from: FROM_ADDRESS, to: TO_ADDRESS, subject, html, text };
    let result = await resend.emails.send({ ...email, replyTo });

    if (result.error) {
      console.error('Resend send error', result.error);
      // A lead must never be lost because of the Reply-To header alone: if one
      // was set, try once more without it (the address is still in the body).
      if (replyTo) {
        result = await resend.emails.send(email);
        if (result.error) console.error('Resend send error (retry without Reply-To)', result.error);
      }
      if (result.error) {
        return res.status(500).json({ error: 'Could not send. Please try again or text me.' });
      }
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Unexpected send error', err);
    return res.status(500).json({ error: 'Could not send. Please try again or text me.' });
  }
}
