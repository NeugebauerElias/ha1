# 🐺 Werwolf – Web-App mit automatischem Erzähler

Alle spielen am eigenen Handy. Die App ist der Erzähler: Sie sagt an, wer aufwacht, sammelt die nächtlichen Aktionen ein, verkündet morgens die Toten, führt die Abstimmung durch und erkennt, wer gewonnen hat.

## So wird gespielt

1. **Einer erstellt ein Spiel** (wird Host) und zeigt den **4-stelligen Code bzw. QR-Code**.
2. Alle anderen öffnen die Seite am Handy und **treten mit Namen + Code bei**.
3. Der Host stellt die **Rollen** ein (oder nimmt den automatischen Vorschlag) und startet.
4. Jeder schaut sich heimlich seine **Rollenkarte** an und tippt auf „Gesehen“.
5. **Niemand muss Erzähler sein.** Nachts schließen alle die Augen. Wer dran ist, dessen Handy **vibriert kurz** und zeigt die geheime Aktion an.
   Bei Sonnenaufgang **vibrieren alle Handys lang und spielen einen kurzen Ton**, und auf jedem Handy steht, **wer in der Nacht gestorben ist** (inkl. Rolle, falls aufgedeckt).
   Optional kann ein Gerät mit 🔊 alle Ansagen laut vorlesen (im Menü ☰ einstellbar).
6. Am Tag wird diskutiert. Wer abstimmen will, tippt auf **„Bereit“**. Sobald die Mehrheit bereit ist, startet die **Abstimmung** am Handy.

**iPhone:** Safari kann nicht vibrieren. iPhone-Spieler sollten nachts ab und zu kurz aufs Display blinzeln, ob sie dran sind (oder den Ton anlassen), der Morgen-Ton kommt aber auch dort.

Wenn jemand nicht reagiert, kann der Host im Menü ☰ den aktuellen Schritt überspringen.
Wer die Seite neu lädt oder das Handy sperrt, landet automatisch wieder im Spiel. Auf einem anderen Gerät kommt man mit dem gleichen Namen und Code wieder rein.

## Rollen

| Rolle | Fähigkeit |
|---|---|
| 🐺 Werwolf | Wählen nachts gemeinsam ein Opfer (sie sehen live, wen die anderen Wölfe wählen). Sind sie sich nach 30 s nicht einig, entscheidet die Mehrheit. |
| 🔮 Seherin | Sieht jede Nacht die Rolle eines Spielers. |
| 🧪 Hexe | Sieht das Opfer der Wölfe; je einmal im Spiel: Heiltrank und Gifttrank. |
| 💘 Amor | Verliebt in der ersten Nacht zwei Spieler. Stirbt einer, stirbt der andere vor Kummer. Sind Wolf und Dorfbewohner verliebt und als Letzte übrig, gewinnt das Paar. |
| 🏹 Jäger | Nimmt beim Tod einen Spieler mit. |
| 🃏 Narr | Gewinnt allein, wenn er am Tag gehängt wird. |
| 💋 Dorfnutte | Schläft jede Nacht bei jemandem (oder zuhause). Wird sie zuhause angegriffen, während sie weg ist, überlebt sie. Schläft sie beim Opfer der Wölfe oder (abschaltbar) bei einem Werwolf, stirbt sie. |
| 🛡️ Beschützer | Beschützt jede Nacht einen Spieler vor den Wölfen (nicht zweimal hintereinander denselben). |
| 🐦‍⬛ Rabe | Markiert jede Nacht einen Spieler – der startet am Tag mit 2 Stimmen gegen sich. |
| 👴 Dorfältester | Überlebt den ersten Angriff der Werwölfe. |
| 🧒 Wildes Kind | Wählt in Nacht 1 ein Vorbild. Stirbt es, wird das Kind zum Werwolf. |
| 😈 Verfluchter | Wird er von den Wölfen angegriffen, stirbt er nicht, sondern wird selbst zum Werwolf. |
| 🧑‍🌾 Dorfbewohner | Keine Fähigkeit, füllt die restlichen Plätze. |

**Nachtreihenfolge:** Amor → Verliebte → Wildes Kind (diese drei nur in der 1. Nacht) → Seherin → Beschützer → Dorfnutte → Rabe → Werwölfe → Hexe.
Die Hexe sieht nur ein Opfer, wenn der Angriff wirklich jemanden töten würde (nicht bei geschütztem Spieler, abwesender Dorfnutte, Dorfältestem oder Verfluchtem).
Ist eine Rolle tot, wird ihr Schritt trotzdem mit zufälliger Dauer angesagt, damit niemand es am Timing merkt.

**Abstimmung:** Wer die meisten Stimmen hat, wird gehängt. Bei Gleichstand gibt es eine Stichwahl, bei erneutem Gleichstand stirbt niemand.

**Einstellungen (Lobby):** Rollen der Toten aufdecken · Tote sehen alle Rollen · Dorfnutte stirbt beim Werwolf · Abstimmung:
- 🕶️ **Anonym:** Während der Abstimmung sieht niemand etwas.
- 🔢 **Nur Anzahl:** Während der Abstimmung sieht man nur die Stimmenzahl.
- 👀 **Offen:** Alle sehen live, wer wen wählt.

Nach jeder Abstimmung wird in allen Modi aufgedeckt, wer wen gewählt hat.

**Geheimes bleibt geheim:** Auf dem Handy steht nichts, was die eigene Rolle verrät (keine Wolfs-Kollegen, keine Herzen, keine Visionen). Wer nachschauen will, tippt oben auf 👁 – die Karte verschwindet nach 8 Sekunden von selbst.

**Geräusche:** Wolfsheulen, Hexenkessel, quietschendes Bett, Rabe, Totenglocke, Schuss … Sie werden im Browser erzeugt und laufen auf dem Gerät, auf dem im Menü ☰ „🎵 Geräusche“ an ist (beim Host standardmäßig).

## Lokal starten (z. B. im WLAN)

Voraussetzung: [Node.js](https://nodejs.org) ab Version 18.

```bash
cd werwolf
npm install
npm start
```

Der Server gibt die Adressen aus, z. B. `http://192.168.0.23:3000`. Alle Handys im selben WLAN öffnen diese Adresse.

## Kostenlos online stellen (Render.com)

Im Repo liegt eine fertige `render.yaml`, du musst nichts eintragen:

1. Kostenloses Konto auf <https://render.com> anlegen (am einfachsten „Sign in with GitHub“).
2. **New → Blueprint** → dieses Repository auswählen (bei Bedarf Render den Zugriff darauf erlauben).
3. Den Branch mit der App wählen und auf **Apply / Deploy Blueprint** klicken.
4. Nach ein paar Minuten steht unter dem Service „werwolf“ eine Adresse wie `https://werwolf-xyz.onrender.com`. Die schickst du allen.

Hinweis: Der kostenlose Render-Server schläft nach ca. 15 Minuten ohne Besucher ein. Der erste Aufruf dauert dann bis zu einer Minute. Spiele liegen nur im Arbeitsspeicher; bei einem Neustart des Servers gehen laufende Spiele verloren.

## Entwicklung

```bash
npm test                          # Regeltests (Dorfnutte, Hexe, Amor, Jäger, Narr, Stichwahl …)
WERWOLF_SPEED=0.1 npm start       # Erzähler 10× schneller, praktisch zum Ausprobieren
```

- `game.js`: komplette Spiellogik und Erzähler-Ablauf
- `server.js`: Express + Socket.io, Räume, Wiederverbinden, QR-Code
- `public/`: Handy-Oberfläche (reines HTML/CSS/JS). Die Sprachausgabe nutzt die eingebaute Stimme des Browsers (Web Speech API).

---

# 🎭 Pantomime (gleicher Server)

Unter **`/pantomime/`** läuft zusätzlich ein Pantomime-Spiel (z. B. `https://wolfys.onrender.com/pantomime/`).
Ein Handy wandert reihum, alles läuft im Browser, und der Spielstand bleibt auch beim Neuladen erhalten.

- Teams mit eigenen Namen (2–8), Zeit pro Runde 30–120 s
- 16 Kategorien mit je ~42 Begriffen auf **Deutsch und Englisch** (668 pro Sprache), inkl. „Absurde Situationen“, „Redewendungen“ und **18+** (nur nach Bestätigung)
- Schwierigkeit Leicht/Mittel/Schwer = 1/2/3 Punkte, filterbar
- Pro Runde so viele Begriffe wie möglich; **einmal Überspringen** pro Runde, kostet 5 Sekunden
- Spielende nach Zielpunktzahl oder Rundenzahl (jedes Team kommt gleich oft dran)
- **Spielmodi** (vor dem Spiel wählbar, pro Runde ausgelost, gilt dann für alle Teams dieser Runde):
  🎭 Klassisch · 👯 Partner-Pantomime (zu zweit vorspielen) · 🪆 Marionette (einer formt den anderen) · 🔊 Geräusche (nur Geräusche, keine Worte/Gesten) – jeweils mit eigenen Begriffen
- **Keine Wiederholungen:** Gespielte Begriffe werden auf dem Handy gemerkt und kommen erst nach „Gespielte zurücksetzen“ wieder
- **🗑 Begriffe entfernen:** In der Auswertung lassen sich doofe Begriffe dauerhaft löschen (wiederherstellbar im Setup)
- Auswertung nach jeder Runde, versehentliche Punkte lassen sich korrigieren
- Countdown, Ticken in den letzten 10 Sekunden, Ding, Buzzer, Pause

Die Begriffe stehen in `public/pantomime/words.js` und lassen sich dort leicht erweitern.
