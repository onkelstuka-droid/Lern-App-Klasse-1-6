"""Erzeugt src/qr.js mit fertigen QR-Code-Mustern für die festen Links der Lern-App (1.33).
Nur nötig, wenn sich ein Link ändert:  pip install qrcode  &&  python3 tools/make_qr.py
Die App selbst braucht keine Bibliothek – qrSvg() in qr.js zeichnet das Muster als SVG."""
import os, qrcode
LINKS = {
    "web": "https://onkelstuka-droid.github.io/Lern-App-Klasse-1-6/",
    "apk": "https://github.com/onkelstuka-droid/Lern-App-Klasse-1-6/releases/latest/download/Lern-App.apk",
}
out = ["/* QR-Codes (erzeugt von tools/make_qr.py – nicht von Hand ändern). Je Zeile ein Bit-Muster in Hex. */", "const QR_DATA = {"]
for k, url in LINKS.items():
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
    q.add_data(url); q.make(fit=True)
    m = q.get_matrix(); n = len(m)
    rows = []
    for r in m:
        bits = "".join("1" if c else "0" for c in r).ljust((n + 3) // 4 * 4, "0")
        rows.append("%0*x" % (len(bits) // 4, int(bits, 2)))
    out.append(f'  {k}: {{ url: "{url}", n: {n}, rows: "{" ".join(rows)}" }},')
out.append("};")
out.append("""function qrSvg(key) { // weißer Rand (4 Felder), schwarze Felder als ein Pfad
  const q = QR_DATA[key], n = q.n, B = 4, rows = q.rows.split(" ");
  let d = "";
  rows.forEach((h, y) => { const bits = h.split("").map(c => parseInt(c, 16).toString(2).padStart(4, "0")).join(""); for (let x = 0; x < n; x++) if (bits[x] === "1") d += `M${x + B} ${y + B}h1v1h-1z`; });
  return `<svg class="qr-svg" viewBox="0 0 ${n + 2 * B} ${n + 2 * B}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}""")
p = os.path.join(os.path.dirname(__file__), "..", "src", "qr.js")
open(p, "w").write("\n".join(out) + "\n")
print("geschrieben:", p)
