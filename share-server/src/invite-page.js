// Copyright (c) 2026. Licensed under AGPLv3.
//
// What an invitation link opens in a browser. The note's key is after the "#",
// so this page's script can hand it to the app while the server never gets it.
// Nothing here loads from anywhere else.

const SCRIPT = `
const es = /^(es|ca|gl|eu)/i.test(navigator.language);
const text = es ? {
  title: "Te han invitado a una nota",
  intro: "Ábrela en Open Keep para verla y editarla entre los dos.",
  open: "Abrir en Open Keep",
  copy: "Copiar la invitación",
  copied: "Copiada",
  help: "¿No se abre? Copia la invitación y pégala en Open Keep, en Ajustes → Notas compartidas. Necesitas una versión de la app con notas compartidas.",
  warning: "Quien tenga este enlace puede leer y cambiar la nota.",
  broken: "A este enlace le falta una parte. Pide que te lo envíen otra vez.",
} : {
  title: "You've been invited to a note",
  intro: "Open it in Open Keep to read and edit it together.",
  open: "Open in Open Keep",
  copy: "Copy the invitation",
  copied: "Copied",
  help: "Doesn't open? Copy the invitation and paste it into Open Keep, in Settings → Shared notes. You need a version of the app that has shared notes.",
  warning: "Anyone with this link can read and change the note.",
  broken: "Part of this link is missing. Ask for it to be sent again.",
};
document.documentElement.lang = es ? "es" : "en";
document.title = text.title;
for (const node of document.querySelectorAll("[data-text]")) node.textContent = text[node.dataset.text];
const link = location.href;
if (!/^#[\\w-]{43}$/.test(location.hash)) {
  document.getElementById("actions").remove();
  document.getElementById("intro").textContent = text.broken;
} else {
  document.getElementById("open").href = "openkeep://join?link=" + encodeURIComponent(link);
  document.getElementById("copy").addEventListener("click", async (event) => {
    await navigator.clipboard.writeText(link);
    event.target.textContent = text.copied;
  });
}
`;

const STYLE = `
:root { color-scheme: light dark; --bg: #fffdf7; --fg: #1f1d18; --soft: #6b665a; --accent: #f5c518; --line: #d8d2c2; }
@media (prefers-color-scheme: dark) { :root { --bg: #1b1a17; --fg: #f1eee5; --soft: #aaa495; --line: #4a463b; } }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: var(--bg); color: var(--fg); font: 17px/1.5 system-ui, sans-serif; }
main { max-width: 26rem; padding: 2rem 1.5rem; }
h1 { font-size: 1.6rem; line-height: 1.25; margin: 0 0 .5rem; }
p { margin: 0 0 1.25rem; }
#open, #copy { display: block; box-sizing: border-box; width: 100%; padding: .9rem; margin-bottom: .75rem; border-radius: 999px; font: inherit; font-weight: 600; text-align: center; text-decoration: none; cursor: pointer; }
#open { background: var(--accent); color: #1f1d18; border: 1px solid var(--accent); }
#copy { background: none; color: var(--fg); border: 1px solid var(--line); }
small { display: block; color: var(--soft); margin-top: 1rem; }
`;

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Open Keep</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<h1 data-text="title"></h1>
<p id="intro" data-text="intro"></p>
<div id="actions">
<a id="open" data-text="open"></a>
<button id="copy" type="button" data-text="copy"></button>
<small data-text="help"></small>
<small data-text="warning"></small>
</div>
</main>
<script>${SCRIPT}</script>
</body>
</html>`;

const cspHash = async (text) => {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
};

export const invitePage = async () =>
    new Response(HTML, {
        headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Content-Security-Policy": `default-src 'none'; script-src ${await cspHash(SCRIPT)}; style-src ${await cspHash(STYLE)}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        },
    });
