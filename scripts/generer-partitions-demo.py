"""Génère les partitions factices de démonstration (public/demo/partitions).

Usage : python3 scripts/generer-partitions-demo.py
Ce sont de fausses partitions : portées, barres de mesure et repères de sections,
pour voir l'aperçu et le téléchargement fonctionner avant d'avoir les vraies.
"""
import random
from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

OUT = Path(__file__).resolve().parent.parent / "public" / "demo" / "partitions"
OUT.mkdir(parents=True, exist_ok=True)

SONGS = [
    {"slug": "demo-afro-groove", "title": "Afro Groove (démo)", "key": "Dm", "tempo": 104,
     "sections": [("Intro", 8), ("Thème A", 16), ("Thème B", 16), ("Solos", 32), ("Pont", 8), ("Thème A", 16), ("Outro", 8)]},
    {"slug": "demo-soul-jazz", "title": "Soul Jazz (démo)", "key": "F", "tempo": 92,
     "sections": [("Intro", 4), ("Thème", 32), ("Solos", 64), ("Échanges", 32), ("Thème", 32), ("Coda", 4)]},
    {"slug": "demo-c-est-la-vie", "title": "C'est la vie (démo)", "key": "G", "tempo": 110,
     "sections": [("Intro", 8), ("Couplet", 16), ("Refrain", 8), ("Couplet", 16), ("Refrain", 8), ("Pont parlé", 16), ("Refrain", 8), ("Outro", 8)]},
]

NOTES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
TRANSPOSITIONS = [
    ("c", "Instruments en ut", 0, "sol"),
    ("bb", "Instruments en si bémol", 2, "sol"),
    ("eb", "Instruments en mi bémol", 9, "sol"),
    ("f", "Clé de fa", 0, "fa"),
]


def transpose(key: str, semitones: int) -> str:
    minor = key.endswith("m")
    root = key[:-1] if minor else key
    i = (NOTES.index(root) + semitones) % 12
    return NOTES[i] + (" mineur" if minor else " majeur")


INK = (0.08, 0.067, 0.063)
ORANGE = (0.85, 0.325, 0.118)

for song in SONGS:
    for code, label, semi, clef in TRANSPOSITIONS:
        rnd = random.Random(song["slug"] + code)
        path = OUT / f"{song['slug']}-{code}.pdf"
        c = canvas.Canvas(str(path), pagesize=A4)
        c.setTitle(f"{song['title']} : {label}")
        c.setAuthor("The Guest List")
        w, h = A4
        m = 48
        c.setFillColorRGB(*INK)
        c.setFont("Times-Bold", 26)
        c.drawString(m, h - 70, song["title"])
        c.setFont("Helvetica", 10.5)
        c.drawString(m, h - 90, f"{label}  |  tonalité : {transpose(song['key'], semi)}  |  {song['tempo']} bpm  |  clé de {clef}")
        c.setFillColorRGB(*ORANGE)
        c.setFont("Helvetica-Bold", 9)
        c.drawRightString(w - m, h - 70, "PARTITION FACTICE (DÉMO)")

        y = h - 135
        bars_per_line = 4
        line_w = w - 2 * m
        for name, bars in song["sections"]:
            lines = max(1, bars // (bars_per_line * 2))
            for li in range(lines):
                if y < 70:
                    c.showPage()
                    y = h - 70
                if li == 0:
                    c.setFillColorRGB(*ORANGE)
                    c.setFont("Helvetica-Bold", 10)
                    c.drawString(m, y + 22, f"{name}  ({bars} mes.)")
                c.setStrokeColorRGB(*INK)
                c.setLineWidth(0.6)
                for s in range(5):
                    c.line(m, y - s * 5, m + line_w, y - s * 5)
                for b in range(bars_per_line + 1):
                    x = m + b * line_w / bars_per_line
                    c.setLineWidth(1.2 if b in (0, bars_per_line) else 0.8)
                    c.line(x, y, x, y - 20)
                # quelques notes au hasard pour l'allure
                c.setFillColorRGB(*INK)
                for b in range(bars_per_line):
                    for n in range(4):
                        x = m + b * line_w / bars_per_line + 14 + n * (line_w / bars_per_line - 20) / 4
                        ny = y - rnd.randint(0, 8) * 2.5
                        c.ellipse(x - 3.2, ny - 2.3, x + 3.2, ny + 2.3, fill=1, stroke=0)
                        c.setLineWidth(0.8)
                        c.line(x + 3, ny, x + 3, ny + 16)
                y -= 52
            y -= 10
        c.setFont("Helvetica", 8)
        c.setFillColorRGB(0.4, 0.4, 0.4)
        c.drawString(m, 36, "The Guest List : données de démonstration, à remplacer depuis /admin.")
        c.save()
        print(path.name, path.stat().st_size)
