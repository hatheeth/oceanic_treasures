import { env } from '../config/env.js';

const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => `$${Number(n).toFixed(2)}`;
const BRAND = '#173F40';

// Never throws and never blocks an order: a failed email is logged and nothing more.
async function send({ to, subject, html, text }) {
  if (!env.resendApiKey) {
    console.log(`[email] skipped (no RESEND_API_KEY): "${subject}" to ${to}`);
    return;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.emailFrom,
        to,
        subject,
        html,
        text,
        ...(env.emailReplyTo && { reply_to: env.emailReplyTo }),
      }),
    });
    if (!res.ok) console.error('[email] failed:', res.status, await res.text());
  } catch (err) {
    console.error('[email] error:', err.message);
  }
}

function layout(heading, body) {
  return `<!doctype html><html><body style="margin:0;background:#F9F7F2;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F9F7F2;padding:24px 0;"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e5e7eb;">
<tr><td style="background:${BRAND};padding:20px 28px;color:#ffffff;font-family:Georgia,serif;font-size:22px;">Oceanic Treasures</td></tr>
<tr><td style="padding:28px;font-size:14px;line-height:1.6;">
<h1 style="font-family:Georgia,serif;font-weight:normal;color:${BRAND};font-size:26px;margin:0 0 16px;">${heading}</h1>
${body}
</td></tr>
<tr><td style="padding:16px 28px;background:#E2EBE9;font-size:12px;color:#4b5563;">Sea-inspired objects. Everyday joy.</td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href, label) =>
  `<p style="margin:24px 0;"><a href="${esc(href)}" style="background:${BRAND};color:#ffffff;text-decoration:none;padding:12px 24px;font-size:14px;display:inline-block;">${esc(label)}</a></p>`;

export function sendOrderConfirmation(order) {
  const lookupUrl = `${env.siteUrl}/orders/lookup`;
  const rows = order.items
    .map(
      (i) => `<tr>
<td style="padding:10px 0;border-bottom:1px solid #eee;">${esc(i.name)}<br><span style="color:#6b7280;font-size:12px;">${esc(i.finish)} · Qty ${i.quantity}</span></td>
<td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;">${money(i.price * i.quantity)}</td></tr>`
    )
    .join('');
  const a = order.shippingAddress;

  const html = layout(
    'A little coast is coming your way.',
    `<p>Thank you, ${esc(order.customerName)}. We're getting your treasures ready.</p>
<p style="margin:0;color:#6b7280;font-size:12px;">ORDER NUMBER</p>
<p style="margin:0 0 20px;font-size:18px;color:${BRAND};"><strong>${esc(order.id)}</strong></p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">${rows}
<tr><td style="padding:8px 0;color:#6b7280;">Subtotal</td><td style="text-align:right;">${money(order.subtotal)}</td></tr>
<tr><td style="padding:2px 0;color:#6b7280;">${esc(order.shippingMethod)}</td><td style="text-align:right;">${money(order.shipping)}</td></tr>
<tr><td style="padding:2px 0;color:#6b7280;">Tax</td><td style="text-align:right;">${money(order.tax)}</td></tr>
<tr><td style="padding:10px 0;border-top:1px solid #ddd;"><strong>Total</strong></td><td style="padding:10px 0;border-top:1px solid #ddd;text-align:right;"><strong>${money(order.total)}</strong></td></tr>
</table>
<p style="margin:20px 0 4px;color:#6b7280;font-size:12px;">SHIPPING TO</p>
<p style="margin:0;">${esc(a.name)}<br>${esc(a.street)}<br>${esc(a.cityStateZip)}<br>${esc(a.country)}</p>
<p style="margin:16px 0 0;">Estimated delivery: ${esc(order.estimatedDelivery)}</p>
${button(lookupUrl, 'Track your order')}
<p style="color:#6b7280;font-size:12px;">You can check your order any time with your order number and this email address. You can also cancel it there until we start preparing it.</p>`
  );

  const text = `Thank you, ${order.customerName}.\n\nOrder ${order.id}\n${order.items
    .map((i) => `- ${i.name} x${i.quantity}  ${money(i.price * i.quantity)}`)
    .join('\n')}\n\nTotal: ${money(order.total)}\nShipping to: ${a.name}, ${a.street}, ${a.cityStateZip}, ${a.country}\nEstimated delivery: ${order.estimatedDelivery}\n\nTrack or cancel: ${lookupUrl}\n`;

  return send({ to: order.customerEmail, subject: `Your Oceanic Treasures order ${order.id}`, html, text });
}

export function sendOrderCancelled(order) {
  const html = layout(
    'Your order has been cancelled.',
    `<p>Hi ${esc(order.customerName)}, order <strong>${esc(order.id)}</strong> has been cancelled and your items are back on the shelf.</p>
<p>If you have any questions, including about a payment, just reply to this email or contact us.</p>
${button(`${env.siteUrl}/shop`, 'Continue shopping')}`
  );
  const text = `Hi ${order.customerName},\n\nOrder ${order.id} has been cancelled and your items are back on the shelf.\n\nContinue shopping: ${env.siteUrl}/shop\n`;
  return send({ to: order.customerEmail, subject: `Your order ${order.id} has been cancelled`, html, text });
}