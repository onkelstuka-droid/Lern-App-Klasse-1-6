# Baut „Lernspiele für Senioren“ aus lernspiele/src/ zu lernspiele/index.html (eine Datei, ohne Offline-Speicher).
# Die Inhalte von Kopf-Fit (../kopf-fit/src/data.js) werden mitbenutzt.
# Aufruf: python3 lernspiele/build.py  – danach committen und pushen (GitHub Pages veröffentlicht automatisch)
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(p, encoding='utf-8').read()
JS = ['../kopf-fit/src/data.js', 'src/data.js', 'src/sheets.js', 'src/app.js']
css, body = rd('src/style.css'), rd('src/body.html')
js = '\n'.join(rd(p) for p in JS)
head = '''<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lernspiele für Senioren</title>
<meta name="description" content="Lernspiele für Senioren: über 200 Rätsel- und Spielblätter für Seniorengruppen zum Ausdrucken – mit Lösungen. Kostenlos.">
<meta name="theme-color" content="#2b6cb0">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%A7%A0%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&display=swap">
<style>
''' + css + '''</style>
</head><body>
'''
open('index.html', 'w', encoding='utf-8').write(head + body + '<script>\n' + js + '\n</script>\n</body></html>\n')
print("ok", len(js) // 1024, "KB JS")
