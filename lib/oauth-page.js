// Markup for the OAuth consent and error screens. No scripts or web fonts: the CSP forbids them.
import { escapeHtml } from './oauth.js';

const CSS = `
:root{--gold:#d1be78;--hi:#f3e3a6;--ink:#f6f2e6;--dim:#a49e8d;color-scheme:dark}
*{box-sizing:border-box;margin:0}
body{min-height:100vh;background:#000;color:var(--ink);font:16px/1.6 "Avenir Next",Avenir,"Segoe UI",system-ui,sans-serif;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.poster{display:grid;place-content:center;justify-items:center;gap:2.5rem;padding:3rem;background:radial-gradient(circle closest-side,#4a3d14 0,#1a1506 55%,#000 100%)}
.poster img{width:min(30vw,24rem);height:auto;border-radius:50%;box-shadow:0 0 0 1px #d1be7855,0 0 90px #d1be7866,0 40px 80px #000;animation:lights 1.4s ease-out both}
.brand{font:400 clamp(1.6rem,3vw,2.6rem)/1 Didot,"Bodoni 72","Playfair Display",Georgia,serif;letter-spacing:.04em;color:var(--gold)}
main{align-self:center;width:100%;max-width:34rem;padding:3rem clamp(1.25rem,5vw,4.5rem)}
h1{font:400 clamp(2.5rem,4.6vw,4rem)/1.04 Didot,"Bodoni 72","Playfair Display",Georgia,serif;margin-bottom:1rem;text-wrap:balance}
p{color:var(--dim)}
b{color:var(--ink);font-weight:600;overflow-wrap:anywhere}
a{color:var(--gold)}
.credits{display:flex;align-items:baseline;gap:.75rem;margin:2rem 0;padding:1.25rem 0;border-block:1px solid #d1be7833;color:var(--dim)}
.credits strong{font:400 3.5rem/1 Didot,"Bodoni 72",Georgia,serif;color:var(--hi);font-variant-numeric:lining-nums}
ul{list-style:none;padding:0;display:grid;gap:.6rem}
li{padding-left:1.75rem;position:relative}
li::before{content:"✓";position:absolute;left:0;color:var(--gold)}
li.no{color:var(--dim)}
li.no::before{content:"✕";color:#7d776a}
form{display:flex;flex-wrap:wrap;gap:.75rem;margin:2.25rem 0 1.25rem}
.cap{flex:1 0 100%;display:flex;justify-content:space-between;align-items:center;gap:1rem}
.cap input{width:9rem;font:inherit;font-size:1.25rem;text-align:right;color:var(--hi);background:transparent;border:1px solid #d1be7855;border-radius:.75rem;padding:.6rem .9rem}
button{font-family:inherit;font-size:1.05rem;font-weight:700;line-height:1;border-radius:999px;padding:1.15rem 2rem;cursor:pointer;border:1px solid #d1be7855;background:transparent;color:var(--ink);transition:transform .15s,box-shadow .2s,background .2s}
button[value=allow]{flex:1 1 14rem;border:0;color:#140f00;background:linear-gradient(135deg,#f7e9ae,#d1be78 45%,#a98f45);box-shadow:0 10px 40px #d1be7844}
button[value=allow]:hover{transform:translateY(-2px);box-shadow:0 14px 52px #d1be7877}
button[value=deny]:hover{background:#d1be781a}
button:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid var(--hi);outline-offset:3px}
.note{font-size:.85rem}
@keyframes lights{from{opacity:0;filter:brightness(.3);transform:scale(.96)}}
@media (max-width:52rem){body{display:block}.poster{padding:2.5rem 1rem 1rem;gap:1rem}.poster img{width:9rem}main{margin:0 auto;padding-top:1.5rem}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

export const page = (body) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Naga Films</title><style>${CSS}</style></head>` +
  `<body><div class="poster"><img src="/assets/naga-emblem.png" width="192" height="192" alt=""><p class="brand">Naga Films</p></div><main>${body}</main></body></html>`;

export const consentBody = ({ clientName, email, balance, host, params, dailyCap = 100 }) => {
  const hidden = Object.entries(params).map(([k, v]) => `<input type="hidden" name="${k}" value="${escapeHtml(v)}">`).join('');
  return (
    `<h1>Connect ${escapeHtml(clientName)}?</h1><p>Signed in as <b>${escapeHtml(email)}</b></p>` +
    `<div class="credits"><strong>${escapeHtml(balance)}</strong> credits left</div>` +
    `<ul><li>See your credit balance</li><li>Generate images and videos with your credits, up to your daily limit</li>` +
    `<li class="no">Cannot see your password or payment details</li></ul>` +
    `<form method="post">${hidden}<label class="cap">Daily limit in credits<input type="number" name="daily_cap" value="${escapeHtml(dailyCap)}" min="10" max="100000" step="1" required></label><button name="decision" value="allow">Allow</button><button name="decision" value="deny" formnovalidate>Cancel</button></form>` +
    `<p class="note">You can revoke access any time. The result is sent to <b>${escapeHtml(host)}</b>.</p>`
  );
};
