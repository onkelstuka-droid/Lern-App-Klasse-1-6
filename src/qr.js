/* QR-Codes (erzeugt von tools/make_qr.py – nicht von Hand ändern). Je Zeile ein Bit-Muster in Hex. */
const QR_DATA = {
  web: { url: "https://onkelstuka-droid.github.io/Lern-App-Klasse-1-6/", n: 33, rows: "fe04203f8 82f004a08 bab3162e8 baabedae8 ba4bd42e8 82134c208 feaaaabf8 009b82000 82864be70 781f350e0 838f466b0 ec8ca83f0 ba5d31f10 753871b58 5e93aefd0 10f882ca8 8a4dd2d88 a1c3fb268 3f8517168 68d80bce8 5aa4334d8 fd54393c0 aa520ee50 98e1aaf78 c70eb9fe8 00ebf08a8 fe1fc9aa0 824f698e0 ba5182fc0 ba4e7e5d8 ba21125f8 8206331e0 febb43d10" },
  apk: { url: "https://github.com/onkelstuka-droid/Lern-App-Klasse-1-6/releases/latest/download/Lern-App.apk", n: 41, rows: "feaba6063f8 828b580b208 bab9fd1a2e8 ba1f9b8eae8 babbb327ae8 82624d48208 feaaaaaabf8 004caa79000 9fb6d18d4b8 ecd597f7188 03f641182a0 d450c9258d0 73f0b0dc600 499af8623d8 7ebb5df16b8 25870b38df8 c6140ac0408 3464fe91cc0 5e96f9f97c8 4592844baf0 33f5accd268 451f17d71c0 82a0a3d6320 3126519c3d8 d61d1990b40 682e457cba8 5b8e1c59858 f00f9b0b6e8 77613a41140 b5794fb7a80 cb16695b4b8 e9af02c1b70 fea2c03fff8 00a571528d0 fec9055fac0 828e38d58c8 baf15741f88 bac4a778930 ba20d890588 8222ea824e8 fed6cbd1ac0" },
};
function qrSvg(key) { // weißer Rand (4 Felder), schwarze Felder als ein Pfad
  const q = QR_DATA[key], n = q.n, B = 4, rows = q.rows.split(" ");
  let d = "";
  rows.forEach((h, y) => { const bits = h.split("").map(c => parseInt(c, 16).toString(2).padStart(4, "0")).join(""); for (let x = 0; x < n; x++) if (bits[x] === "1") d += `M${x + B} ${y + B}h1v1h-1z`; });
  return `<svg class="qr-svg" viewBox="0 0 ${n + 2 * B} ${n + 2 * B}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
