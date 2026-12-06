// Smartcar returns here with ?user_id=... .
// iOS may run this in Safari rather than inside the installed web app, and the two
// do not share storage, so we show the code as well as offering the direct hand-off.
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const page = (body) =>
  new Response(
    `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Pit Lane</title><style>
*{box-sizing:border-box}
body{margin:0;padding:28px 20px calc(28px + env(safe-area-inset-bottom));background:#0a0a0a;color:#f2f2f2;
 font:16px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;
 display:flex;flex-direction:column;align-items:center;min-height:100vh}
.w{width:100%;max-width:420px}
h1{font-size:21px;margin:0 0 8px;letter-spacing:-.01em}
p{color:#9a9a9a;font-size:14.5px;margin:0 0 18px}
code{display:block;background:#161616;border:1px solid #262626;border-radius:12px;
 padding:14px;font-size:13px;word-break:break-all;color:#f2f2f2;margin-bottom:12px;
 font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
a.btn,button{display:block;width:100%;padding:15px;border-radius:13px;border:none;cursor:pointer;
 font:inherit;font-weight:650;font-size:15px;text-align:center;text-decoration:none;margin-bottom:10px}
a.btn{background:#e5484d;color:#fff}
button{background:#1c1c1c;color:#f2f2f2;border:1px solid #2c2c2c}
.ok{color:#5fb878}
</style></head><body><div class="w">${body}</div></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }
  );

export function onRequestGet({ request }) {
  const q = new URL(request.url).searchParams;
  const uid = q.get("user_id") || "";
  const origin = new URL(request.url).origin;

  if (!uid) {
    const why = q.get("error_description") || q.get("error") || "Smartcar did not return an account id.";
    return page(
      `<h1>Linking didn’t finish</h1><p>${esc(why)}</p>
       <a class="btn" href="${origin}/">Back to Pit Lane</a>`
    );
  }

  return page(
    `<h1 class="ok">Vehicle linked</h1>
     <p>If Pit Lane doesn’t pick this up by itself, copy the code below and paste it into
        Settings &rarr; Connected car &rarr; Enter link code.</p>
     <code id="c">${esc(uid)}</code>
     <a class="btn" href="${origin}/?scuid=${encodeURIComponent(uid)}">Open Pit Lane</a>
     <button onclick="navigator.clipboard&&navigator.clipboard.writeText(document.getElementById('c').textContent).then(function(){this.textContent='Copied'}.bind(this),function(){})">Copy code</button>`
  );
}
