'use strict';

/**
 * Erzähler-Texte. Für jede Situation gibt es mehrere Varianten, damit es
 * nicht jede Nacht gleich klingt. Funktionen bekommen Werte wie Namen.
 */
const T = {
  nightFirst: [
    'Willkommen in unserem kleinen Dorf. Die Felder sind still, die Fensterläden geschlossen. Doch unter euch lauert etwas, das nicht menschlich ist. Die Sonne versinkt hinter den Hügeln. Schließt die Augen. Die erste Nacht beginnt.',
    'Es war einmal ein friedliches Dorf. Bis zu dieser Nacht. Ein kalter Wind zieht durch die Gassen, irgendwo heult etwas in der Ferne. Alle schließen die Augen. Und hofft, dass ihr sie morgen wieder öffnet.',
    'Der Vollmond steigt über den Kirchturm. Die Hunde des Dorfes haben aufgehört zu bellen. Sie wissen etwas, das ihr noch nicht wisst. Schließt die Augen. Die Nacht gehört jetzt anderen.',
  ],
  night: [
    (n) => `Die Sonne geht unter. Zum ${n}. Mal legt sich die Dunkelheit über das Dorf. Schließt die Augen.`,
    (n) => `Nacht ${n}. Die Kerzen erlöschen eine nach der anderen. Jeder verriegelt seine Tür, als würde das etwas nützen. Alle schließen die Augen.`,
    () => 'Der Mond ist zurück, und mit ihm die Angst. Wer wird diese Nacht nicht überleben? Schließt die Augen.',
    () => 'Nebel kriecht aus dem Wald ins Dorf. Ein Käuzchen ruft. Schließt die Augen und haltet den Atem an.',
  ],
  amorWake: [
    'Amor erwacht. Mit Pfeil und Bogen schleicht er durch das schlafende Dorf. Amor, wähle zwei Menschen, deren Herzen von nun an für immer verbunden sind.',
    'Amor öffnet die Augen. Heute Nacht wird geliebt, ob es den beiden passt oder nicht. Amor, wähle die zwei, die sich unsterblich ineinander verlieben.',
  ],
  amorSleep: [
    'Der Pfeil hat getroffen. Amor schließt die Augen und schläft zufrieden ein.',
    'Amor lächelt verschmitzt und schläft wieder ein.',
  ],
  loversWake: [
    'Ich berühre nun die beiden Verliebten. Öffnet die Augen und schaut auf euer Handy. Dort seht ihr, wem euer Herz von nun an gehört.',
    'Zwei Herzen schlagen plötzlich im gleichen Takt. Ihr Verliebten, öffnet die Augen und erkennt einander. Lebt gemeinsam, oder sterbt gemeinsam.',
  ],
  loversSleep: [
    'Die Verliebten schließen die Augen und träumen voneinander.',
    'Die Verliebten schlafen wieder ein. Hoffentlich bleibt ihre Liebe nicht von kurzer Dauer.',
  ],
  childWake: [
    'Das wilde Kind erwacht. Aufgewachsen bei den Wölfen im Wald, sucht es sich nun ein Vorbild unter den Menschen. Wähle weise.',
    'Das wilde Kind öffnet die Augen. Wem willst du nacheifern? Solange dein Vorbild lebt, bleibst du ein Mensch.',
  ],
  childSleep: [
    'Das wilde Kind rollt sich zusammen und schläft wieder ein.',
    'Das wilde Kind hat gewählt und schläft ein. Hoffentlich lebt sein Vorbild lange.',
  ],
  protectorWake: [
    'Der Beschützer erwacht und greift nach seinem Schild. Wessen Tür bewachst du heute Nacht?',
    'Der Beschützer öffnet die Augen. Ein Leben kannst du heute Nacht retten. Wen beschützt du?',
  ],
  protectorSleep: [
    'Der Beschützer bezieht Stellung, und schläft im Stehen ein.',
    'Der Schild ist erhoben. Der Beschützer schließt die Augen.',
  ],
  ravenWake: [
    'Krah! Der Rabe erwacht und breitet seine schwarzen Flügel aus. Auf wessen Dach lässt er sich nieder?',
    'Der Rabe öffnet die Augen. Wen hältst du für verdächtig? Morgen wird das ganze Dorf davon erfahren.',
  ],
  ravenSleep: [
    'Der Rabe hat sein Ziel gefunden und schläft ein.',
    'Der Rabe faltet die Flügel und schließt die Augen.',
  ],
  ravenMark: [
    (name) => `Auf dem Dach von ${name} sitzt ein schwarzer Rabe und krächzt. Ein böses Omen! ${name} geht mit zwei Stimmen Rückstand in die Abstimmung.`,
    (name) => `Krah! Der Rabe hat sich auf das Haus von ${name} gesetzt. Bei der Abstimmung zählen zwei Stimmen gegen ${name}.`,
  ],
  seerWake: [
    'Die Seherin erwacht. Ihre Kristallkugel beginnt zu leuchten. Seherin, wessen wahres Gesicht willst du heute Nacht sehen?',
    'Die Seherin öffnet die Augen. Die Nebel lichten sich, die Geister flüstern. Wähle, wessen Geheimnis du lüften möchtest.',
    'Die Seherin erwacht und blickt in die Flammen. Wen willst du durchschauen?',
  ],
  seerSleep: [
    'Die Kugel wird dunkel. Die Seherin schläft wieder ein, mit einem Geheimnis mehr.',
    'Die Seherin schließt die Augen. Was sie gesehen hat, bleibt vorerst ihr Geheimnis.',
  ],
  harlotWake: [
    'Die Dorfnutte erwacht. Auf leisen Sohlen schleicht sie durch die Gassen. Bei wem verbringt sie heute die Nacht?',
    'Die Dorfnutte öffnet die Augen und richtet ihr Haar. Welche Tür wird ihr heute Nacht geöffnet?',
  ],
  harlotSleep: [
    'Die Dorfnutte hat ein Bett gefunden. Hoffentlich das richtige. Sie schläft ein.',
    'Die Dorfnutte kuschelt sich ein und schläft. Ob sie sich gut entschieden hat, zeigt erst der Morgen.',
  ],
  wolvesWake: [
    'Ein Heulen zerreißt die Stille. Die Werwölfe erwachen, ihre Augen glühen in der Dunkelheit. Werwölfe, erkennt einander, und wählt gemeinsam euer Opfer.',
    'Die Werwölfe öffnen die Augen. Ihr Hunger ist groß, und das Dorf schläft ahnungslos. Einigt euch, wer heute Nacht nicht mehr aufwacht.',
    'Krallen kratzen über Holz. Die Werwölfe sind erwacht. Wählt euer Opfer, aber leise.',
  ],
  wolvesSleep: [
    'Die Werwölfe haben gewählt. Mit vollen Bäuchen schleichen sie zurück in ihre Betten und schließen die Augen.',
    'Das Rudel hat entschieden. Die Werwölfe lecken sich die Lefzen und schlafen wieder ein.',
  ],
  witchWake: [
    'Die Hexe erwacht. In ihrem Kessel brodelt es. Ich zeige dir, wen die Werwölfe heute Nacht geholt haben. Willst du deinen Heiltrank opfern? Oder ist es Zeit für Gift?',
    'Die Hexe öffnet die Augen und greift nach ihren Fläschchen. Leben schenken, oder Leben nehmen? Die Entscheidung liegt bei dir.',
  ],
  witchSleep: [
    'Die Hexe verkorkt ihre Fläschchen und schläft wieder ein.',
    'Der Kessel erkaltet. Die Hexe schließt die Augen.',
  ],
  morning: [
    'Der Hahn kräht. Die ersten Sonnenstrahlen fallen auf das Dorf. Alle öffnen die Augen.',
    'Die Nacht ist vorbei. Langsam erwacht das Dorf. Öffnet die Augen, und zählt, wer noch da ist.',
    'Ein neuer Morgen bricht an. Doch nicht jeder wird ihn sehen. Öffnet die Augen.',
  ],
  noDeath: [
    'Unglaublich, aber wahr. In dieser Nacht ist niemand gestorben. Das Dorf atmet auf. Vorerst.',
    'Alle sind noch da. Ob Glück, Zauberei oder etwas anderes: Diese Nacht hat niemand sein Leben verloren.',
  ],
  victims: [
    (n) => (n === 1 ? 'Doch die Nacht hat ein Opfer gefordert.' : `Doch die Nacht hat ${n} Opfer gefordert.`),
    (n) => (n === 1 ? 'Vor einer Haustür findet das Dorf eine schreckliche Entdeckung.' : `Das Dorf macht ${n} schreckliche Entdeckungen.`),
  ],
  nightDeath: [
    (name) => `${name} wurde am Morgen leblos aufgefunden.`,
    (name) => `${name} wird nie wieder aufwachen.`,
    (name) => `Für ${name} kam jede Hilfe zu spät.`,
    (name) => `${name}s Bett ist leer, die Tür steht offen. ${name} ist tot.`,
  ],
  grief: [
    (name, lover) => `Als ${name} vom Tod von ${lover} erfährt, bricht ${name} das Herz. ${name} stirbt vor Kummer.`,
    (name, lover) => `Ohne ${lover} will ${name} nicht mehr leben. ${name} folgt der großen Liebe in den Tod.`,
  ],
  shot: [
    (name) => `Die Kugel trifft ${name}. ${name} sinkt zu Boden.`,
    (name) => `${name} hatte keine Chance. Der Jäger hat sein Ziel nicht verfehlt.`,
  ],
  reveal: [
    (name, role) => `${name} war ${role}.`,
    (name, role) => `Das Dorf erfährt: ${name} war ${role}.`,
  ],
  discussion: [
    'Jetzt ist es Zeit zu reden. Wer hat sich letzte Nacht verdächtig verhalten? Wer lügt? Wenn ihr bereit zur Abstimmung seid, tippt auf Bereit.',
    'Das Dorf versammelt sich auf dem Marktplatz. Die Stimmung ist angespannt. Diskutiert, beschuldigt, verteidigt euch. Tippt auf Bereit, wenn ihr abstimmen wollt.',
    'Einer von euch hat Blut an den Händen. Findet ihn. Wenn ihr genug geredet habt, tippt auf Bereit.',
  ],
  voteStart: [
    'Die Zeit des Redens ist vorbei. Wer soll am Galgen enden? Stimmt jetzt auf euren Handys ab.',
    'Das Dorf muss eine Entscheidung treffen. Stimmt ab. Wer wird heute gehängt?',
  ],
  runoff: [
    (names) => `Gleichstand! Das Dorf ist gespalten. Es kommt zur Stichwahl zwischen ${names}.`,
  ],
  noLynch: [
    'Das Dorf kann sich nicht einigen. Heute wird niemand gehängt. Hoffentlich bereut ihr das nicht.',
    'Keine Entscheidung. Der Galgen bleibt heute leer. Die Werwölfe wird es freuen.',
  ],
  tieAgain: [
    'Wieder Gleichstand. Das Dorf ist zerstritten, und heute wird niemand gehängt.',
  ],
  lynch: [
    (name, votes) => `Das Urteil ist gefallen. Mit ${votes} ${votes === 1 ? 'Stimme' : 'Stimmen'} schickt das Dorf ${name} an den Galgen.`,
    (name, votes) => `${votes} ${votes === 1 ? 'Finger zeigt' : 'Finger zeigen'} auf ${name}. Es gibt kein Zurück. ${name} wird gehängt.`,
  ],
  hunterWake: [
    (name) => `Doch ${name} war der Jäger! Mit letzter Kraft greift ${name} nach dem Gewehr.`,
    (name) => `${name} war der Jäger, und Jäger gehen nicht allein. Ein letzter Schuss bleibt.`,
  ],
  hunterShot: ['Ein Schuss hallt durch das Dorf!', 'Peng! Ein Schuss zerreißt die Stille.'],
  hunterMiss: ['Der Jäger senkt das Gewehr. Niemand wird mitgenommen.'],
  winVillage: [
    'Der letzte Werwolf ist tot. Das Dorf jubelt, die Glocken läuten. Die Dorfbewohner haben gewonnen!',
    'Es ist vorbei. Kein Heulen mehr in der Nacht. Das Dorf hat gesiegt!',
  ],
  winWolves: [
    'Stille. Niemand ist mehr übrig, außer den Werwölfen. Sie heulen den Mond an. Die Werwölfe haben gewonnen!',
    'Das Dorf ist gefallen. Die Werwölfe haben gewonnen!',
  ],
  winLovers: [
    (a, b) => `Am Ende stehen nur noch ${a} und ${b}. Arm in Arm blicken sie auf das leere Dorf. Die Liebe hat gesiegt. Das Liebespaar gewinnt!`,
  ],
  winNarr: [
    (name) => `${name} lacht am Galgen. ${name} war der Narr, und genau das wollte er. Der Narr gewinnt das Spiel!`,
  ],
  winNone: ['Das Dorf ist ausgestorben. Niemand hat überlebt. Niemand gewinnt.'],
};

const last = new Map();

/** Wählt zufällig eine Variante (nicht zweimal hintereinander dieselbe). */
function say(key, ...args) {
  const list = T[key];
  if (!list) throw new Error(`Unbekannter Erzählertext: ${key}`);
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === last.get(key)) i = (i + 1) % list.length;
  last.set(key, i);
  const v = list[i];
  return typeof v === 'function' ? v(...args) : v;
}

module.exports = { say, TEXTS: T };
