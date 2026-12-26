# Biography Library — Plattform-Wissensbasis

Version: 1.39 — 2026-12-27

<!-- internal -->
Sprache dieser Übersetzung: Deutsch. An docs/PLATFORM_KB.md (EN) ausrichten. Nach jeder Änderung: npm run kb:sync.
<!-- /internal -->

## account_and_biography_model
<!-- public-title: Ein Konto, eine Biografie -->

Jedes Konto verwaltet genau eine Biografie: Autobiografie oder Gedenkbuch (unwiderrufliche Wahl bei Erstellung). Keine zweite Biografie möglich. Eigene Autobiografie + Gedenkbuch: zwei Konten mit verschiedenen E-Mails. Mehrere Gedenkbücher: ein Konto pro Person. Verschiedene Perspektiven auf dieselbe Person: separate Konten. Erstellung nur über /onboarding. Fragen: https://biographylibrary.org/contacts

Löschen. Wenn Sie eine Biografie oder Ihr Konto löschen, werden Text, Fotos, Dateien und die im Archiv aufbewahrten Kopien entfernt. Es bleibt nur ein Verzeichnis ohne Text und ohne persönliche Daten, und die UM-Kennung antwortet weiterhin, dass sie vergeben wurde. Sicherungskopien werden innerhalb von 30 Tagen gelöscht. Nach dem Löschen können Sie mit der Einführung eine neue Biografie anlegen, auch ein Gedenkbuch.

## platform_intro
<!-- public-title: Was Biography Library ist -->

Biography Library ist ein dauerhaftes, quelloffenes, gemeinnütziges digitales Archiv einer Vereinigung in Lugano. Anwendung und KI-Schreibinferenz laufen in der Schweiz (Infomaniak). Datenbank und Anmeldung liegen bei Supabase in der Schweiz. Gesprochene Antworten können in der Europäischen Union erzeugt werden. Nutzer schreiben Autobiografien oder Biografien verstorbener direkter Familienmitglieder. Es ist kein soziales Netzwerk und kein kommerzielles Datengeschäft. Der Hilfe-Assistent erklärt die Plattform in klarer, einfacher Sprache. Er gibt keine Rechts-, Medizin-, Steuer- oder Psychologieberatung. Bei Unsicherheit verweisen Sie auf https://biographylibrary.org/contacts.

## manifesto
<!-- public-title: Prinzipien -->

Kernprinzipien: (1) Jedes Leben verdient Erinnerung. (2) Nur eigene Autobiografie oder Biografie eines verstorbenen direkten Familienmitglieds. (3) Open Source AGPL v3. (4) Ethische Open-Source-KI als Schreibhilfe (Infomaniak in der Schweiz); ersetzt nicht die Stimme der Autorin/des Autors; abschaltbar. Gesprochene Stimme kann einen EU-Anbieter nutzen. (5) Identität bei Registrierung, 18+. (6) Datenschutz: Sichtbarkeit privat, nur mit Link oder öffentlich; Daten werden nie verkauft. (7) Strenge Moderation illegaler/schädlicher Inhalte. (8) Keine Werbung oder Datenverkauf. (9) Langfristige Bewahrung. (10) Gemeinnütziger Verein in Lugano.

## registration_and_onboarding
<!-- public-title: Registrierung und Einführung -->

Registrierung: Vorname, Nachname, E-Mail, Passwort. Mindestens 18 Jahre. Neue Konten kommen auf die Warteliste: Startseite / ist die Landing; Anmeldung unter /login. Nach E-Mail-Bestätigung sehen Sie nur das Anmeldedatum, nie die Wartenummer. Wenn der Verein Zugang gibt, den Assistenten unter /onboarding abschließen (nicht über Home), um die eine Biografie zu erstellen: Typ, Rechtserklärungen, Titel oder Namen und Sichtbarkeit. Es gibt keine Wahl zwischen geführten Kapiteln, Import oder fertigem Text: man kommt auf ein leeres Blatt. Home zeigt nur die bestehende Biografie. Katalog und UM-Resolver bleiben öffentlich.

Lange Anmeldung: Setzen Sie beim Anmelden das Häkchen «Auf diesem Gerät angemeldet bleiben» oder schalten Sie es in den Einstellungen unter Verbundene Geräte ein. Sie gilt 12 Monate und verlängert sich bei jeder Nutzung; sie passt zu einem Telefon, das Angehörige für die erzählende Person vorbereiten. Auf iPhone und iPad fügen Sie die App zuerst zum Home-Bildschirm hinzu und melden sich dann dort an. In den Einstellungen können Sie ein verlorenes Telefon trennen (es kann noch höchstens eine Stunde geöffnet bleiben) oder sich auf allen Geräten abmelden. Abmelden schliesst nur das benutzte Gerät. Eine Passwortänderung trennt alle Geräte.

Zwei Arten, die App zu nutzen: Home begrüsst Sie und bietet bei jedem Öffnen zwei grosse Schaltflächen an. «Erzählen» ist der vereinfachte Modus: eine Frage nach der anderen, gross geschrieben und auch zum Anhören, und eine einzige Hauptschaltfläche zum Sprechen, mit Pause. Danach lesen Sie Ihre Worte, und nichts kommt in die Biografie, bevor Sie «Gut so» wählen. Der Weg hat neun Themen mit je sieben Fragen; er wird in Ihrem Konto gespeichert und geht dort weiter, wo Sie aufgehört haben. Sie können eine andere Frage oder ein anderes Thema wählen. Die neun Themen werden zu Kapiteln: Jede Geschichte kommt in ihr Kapitel, egal in welcher Reihenfolge Sie erzählen. «Biografie lesen» zeigt ein Kapitel nach dem anderen oder die ganze Biografie und liest sie mit der Stimme von Echo vor, auf Italienisch, Englisch, Französisch und Deutsch. Die Stimme von Echo wird von einem Dienst in Frankreich erzeugt, der den vorzulesenden Text erhält; für andere Sprachen, oder wenn der Dienst nicht antwortet, lesen die auf dem Gerät installierten Stimmen. Unter jedem Abschnitt können Sie mit «Ändern» sagen, was falsch ist, auch mehrere Dinge auf einmal (zum Beispiel «Es war Locarno, nicht Lugano»), oder den Satz so sagen, wie er sein soll, etwas hinzufügen oder, wenn es eine Geschichte ist, sie noch einmal erzählen oder löschen. Die Korrektur zeigt die ganzen Sätze, vorher und nachher, mit unterstrichenen neuen Wörtern. Mit «Noch etwas korrigieren» geht es vom bereits korrigierten Text aus weiter, und gespeichert wird nur, wenn Sie «Gut so» wählen. «Schreiben und erzählen» ist der Expertenmodus: das Blatt, Echo, Fotos und Veröffentlichung. Zum Wechseln gehen Sie zurück zu Home oder öffnen in «Erzählen» die Einstellungen, wo Sie auch Schriftgrösse und stärkeren Kontrast finden. «Erzählen» braucht eingeschaltete KI-Funktionen und einen noch bearbeitbaren Text. Bei Gedenkbüchern zeigt es den Namen des Menschen, an den erinnert wird, und stellt andere Fragen für alle, die vom Leben eines anderen erzählen. Eine am Telefon erzählte Geschichte wird in ihrem Kapitel angefügt und nicht von einem Editor gelöscht, der auf einem anderen Gerät offen geblieben ist. Während aus Ihren Worten Text wird, können Sie «Das mache ich später» wählen: Die Aufnahme bleibt auf dem Gerät, und Sie machen weiter, wann Sie möchten. Eine unterbrochene Korrektur oder Ergänzung kehrt zu dem Abschnitt zurück, um den es ging.

App-Version: Unten in den Einstellungen sehen Sie, welche Version Sie verwenden und ob es die neueste ist. Ist die geöffnete App veraltet, bietet ein Hinweis «Aktualisieren» an. Sie lädt nie von selbst neu, und der Hinweis erscheint nicht während einer Aufnahme oder solange Text nicht gespeichert ist.

Sechs Monate zum Abschliessen: Eine nie veröffentlichte Biografie soll innerhalb von 6 Monaten abgeschlossen werden. Die Startseite zeigt das Datum. In den letzten drei Monaten und bei Ablauf wählen Sie dort: für alle veröffentlichen, nur mit Personen teilen, die den Link haben, oder einmalig 6 weitere Monate nehmen. Wir hoffen, dass Sie sie veröffentlichen, aber die Wahl liegt immer bei Ihnen: Nichts wird automatisch geteilt oder gelöscht. Ohne Ihre Wahl wird die Biografie pausiert: Sie können sie lesen und herunterladen und wieder bearbeiten, sobald Sie gewählt haben. Bei Krankheit oder Trauer schreiben Sie an support@biographylibrary.org. Für Personen mit bestehendem Konto beginnen die 6 Monate, wenn sie die aktualisierten Texte akzeptieren.

Ihre Stimme: In den Einstellungen können Sie eine schriftliche Einwilligung unterschreiben, damit wir bis zu 5 kurze Ausschnitte Ihrer Stimme aufbewahren, insgesamt etwa 3 Minuten, aus Aufnahmen, die Sie nach der Unterschrift in der App machen. Das ist freiwillig. Die Ausschnitte werden nur aufbewahrt, nie veröffentlicht oder anderweitig verwendet. Sie können sie anhören, löschen oder die Einwilligung widerrufen, was alles löscht. Ausserhalb der App aufgenommene Dateien werden nicht verwendet.

Aktualisierte Texte: Wenn sich die Datenschutzerklärung oder die Nutzungsbedingungen wesentlich ändern, bittet die App um Ihre Zustimmung. Ohne Zustimmung können Sie Ihre Biografie weiterhin lesen und herunterladen oder Ihr Konto löschen.

Neuigkeiten: Wenn eine wichtige Funktion hinzukommt, zeigt Home einen Hinweis, der sie erklärt. Er bleibt, bis Sie «Verstanden» wählen, auf jedem Gerät, das Sie verwenden. Gibt es mehrere, sehen Sie den neuesten, und «Frühere Neuigkeiten ansehen» öffnet die anderen.

<!-- internal -->
Für Team-Konten nicht verfügbar.
<!-- /internal -->

## writing_modes
<!-- public-title: So funktioniert das Schreiben -->

Ein einziges Blatt, wie ein Schreibprogramm. Es gibt keine schon geschriebenen Lebenskapitel und keinen Freitextmodus. Kapitel sind die Titel, die die Autorin oder der Autor setzt. Ohne Titel bleibt der Text ganz: Kapitel kommen später dazu, sie werden nicht erfunden. Echo darf eine Form vorschlagen, zum Beispiel chronologisch, und lässt Raum für Nachdenken, nicht für eine Faktenliste.

Während Sie an einer Biografie arbeiten, bewahrt Echo ein privates Gedächtnis Ihres Gesprächs auf: den Chatverlauf, eine laufend aktualisierte Zusammenfassung und kurze Notizen, zum Beispiel zu den Personen, die Sie erwähnen, zu Ihren Vorlieben, zu getroffenen Entscheidungen und zu noch offenen Themen. Echo nutzt dieses Gedächtnis nur, damit Sie dort weitermachen können, wo Sie aufgehört haben, und um Fragen vorzuschlagen, wenn etwas zu fehlen scheint. Dieses Gedächtnis ist nie Teil der Biografie und wird Leserinnen und Lesern nie angezeigt. Es wird gelöscht, sobald die Biografie veröffentlicht wird, ebenso wenn Sie die KI-Funktionen deaktivieren oder die Biografie oder Ihr Konto löschen. Wie KI-Daten verarbeitet werden, erfahren Sie in der Datenschutzerklärung.

## ai_tools
<!-- public-title: KI-Schreibwerkzeuge -->

Die Grammatikprüfung liegt im Echo-Bereich unter der Seite (neben den Mikrofon- und Senden-Schaltflächen), nicht in einem Menü in der Formatierungsleiste. Markieren Sie die zu prüfende Stelle, bis zu 4000 Zeichen (zum Beispiel einen Absatz), und drücken Sie Grammatik Prüfen: Es wird nur dieser Abschnitt geprüft (Tippfehler und Syntax, Bedeutung bleibt erhalten), mit Apertus. Ist nichts markiert oder die Auswahl zu lang, erscheint ein Hinweis und es wird nichts an die KI gesendet. Der Nutzungszähler bleibt in der Formatierungsleiste, über der Zeichenzahl, so hoch wie die Schaltflächen. Tageslimit 40, Wochenlimit 200: Jede Prüfung zählt als eine. Nachrichten an Echo und das Vorlesen haben eigene Grenzen. Reset Mitternacht UTC und Montag UTC. Die KI erfindet keine Fakten und veröffentlicht nicht von allein. Echo und die Grammatikprüfung korrigieren Ihren Text, ohne Ihre Stimme zu verändern: Sie fügen keine Fakten, Bilder oder Gefühle hinzu und machen eine schlichte Tatsache nicht dramatisch. Sie sehen jeden Vorschlag, bevor er auf die Seite kommt. In einer Übersetzung gibt es keine KI-Werkzeuge: weder Grammatikprüfung noch Echo.

## conversation_mode
<!-- public-title: Echo unter der Seite -->

Es gibt keinen separaten Konversationsmodus. Die Biografie ist eine einzige Seite und immer bearbeitbar. Echo steht darunter: schwarzer Streifen «Echo — dein Schreibassistent», standardmäßig offen. Ziehen Sie den Streifen, um die Höhe zu wählen, tippen Sie ihn an, um die ganze Höhe zu nutzen, oder verwenden Sie die Schaltflächen Vergrössern und Schliessen; auf dem Telefon schliesst sich Echo, wenn Sie zum Schreiben auf das Blatt tippen. Schließen blendet Chat, Feld und Symbole aus. Ein Entwurf kommt nur auf die Seite, wenn Sie ihn annehmen. Der Chat wird nicht kopiert. Ältere Gespräche bleiben und öffnen sich über Frühere Gespräche. Es gibt keine schwebende Schaltfläche. Stimme: Sie können bis zu 60 Minuten am Stück ohne Unterbrechung sprechen. Die App wandelt die Erzählung nach und nach in Text um, während Sie sprechen, und Echo erhält sie als Ganzes, wenn Sie aufhören. Während der Aufnahme zeigt ein roter REC-Streifen die vergangene Zeit, und die Schaltfläche wird zu einem Stopp-Quadrat. 30 Sekunden vor dem Ende erscheint eine Warnung; am Limit endet die Aufnahme und wird von selbst in Text umgewandelt. Schlägt die Umwandlung fehl, sendet eine Schaltfläche zum erneuten Versuch nur die fehlenden Teile noch einmal. Während Sie sprechen, wird die Aufnahme auch auf Ihrem Gerät gespeichert. Schliesst sich die App oder fehlt die Verbindung, erscheint Ihre Erzählung wieder über dem Nachrichtenfeld, mit Schaltflächen zum Umwandeln in Text oder zum Löschen; ist die App offen, wenn die Verbindung zurückkehrt, geht es von selbst weiter. Die Kopie wird gelöscht, sobald der Text da ist, oder nach 30 Tagen. Lassen Sie beim Sprechen die App offen und den Bildschirm eingeschaltet. Sprechen Sie in der Sprache des Textes, die unter Werkzeuge, Sprache des Textes eingestellt ist: Die Sprache der Oberfläche spielt keine Rolle. In 24 Stunden können Sie etwa 4 Stunden Erzählung oder 60 kurze Nachrichten aufnehmen. Die Antworten von Echo werden nicht vorgelesen, solange Sie die Stimme nicht mit der Lautsprecher-Schaltfläche einschalten; die Wahl wird in diesem Browser gemerkt, und ein weiterer Klick schaltet sie wieder aus.

Echo liest die ganze Biografie, auch eine lange, und kann einen Namen suchen oder zu einem Kapitel gehen. Echo ändert weder Titel noch Sichtbarkeit noch Einstellungen, sondern erklärt, wo das geht. In der Hilfe erscheint «Echo fragen» nur, wenn sich Echo wirklich öffnen lässt: KI-Funktionen eingeschaltet, Zugang gewährt und eine Biografie, an der noch geschrieben wird. Antwortet der Sprachdienst nicht oder ist die Vorlesegrenze der letzten 24 Stunden erreicht, liest eine auf dem Gerät installierte Stimme; gibt es keine, liest Echo nicht vor.

## editor_interface
<!-- public-title: Der Editor -->

Der Editor hat keine obere Leiste. Im linken Menü: Titel (Klick zum Umbenennen), so groß wie die Kapiteltitel, und Autorenname, dann die Kapitelliste, die sich nur füllt, wenn ein Kapiteltitel gesetzt ist. Unten: Speicherstatus, Text oder Audio importieren immer sichtbar, dann Exportieren immer sichtbar, eine Linie, dann Werkzeuge. Darin: Sichtbarkeit (öffnet ein Fenster zur Auswahl zwischen Privat als Standard, Familie mit einem Link zum Kopieren: Wer den Link hat, kann ohne Konto lesen, und Öffentlich mit Lizenzauswahl: Nach der Veröffentlichung steht die Biografie im Katalog), Meine Angaben oder Wer diese Person war, Notizen, Fotos, Buchstruktur, Überprüfung und Veröffentlichung. Bei einem Original wird die Textsprache unter Werkzeuge, Sprache des Textes gewählt; die Schaltfläche Sprache neben der Schriftgröße führt dorthin. Auf Smartphone und Tablet öffnet dasselbe Menü das Symbol links in der Kopfzeile. 
<!-- internal -->
Admin ist nur im Kontomenü rechts, in jeder Größe.
<!-- /internal -->
 Auf einem schmalen Bildschirm liegen die Stile im Menü Stil. Die Schaltfläche zeigt den gewählten Stil, bis er geändert wird: Fett, Kursiv, Titel, Liste •, Liste # oder Zitat.

## um_identifier
<!-- public-title: Die UM-Kennung -->

Jede Biografie erhält bei der Erstellung eine dauerhafte UM-Kennung. Sie wird weder ersetzt noch neu erzeugt. Die Schreibform sieht aus wie UM-0000-XXXX-XXXX-XXXX: UM, Bindestrich, UM-Jahr mit mindestens vier Ziffern, dann der Rest. Jahr 0 UM ist 2026 gregorianisch. Bindestriche und Großschreibung ändern die Kennung nicht. Nur Biography Library (Lugano, CHE-416.014.530) gibt sie aus. 
<!-- internal -->
Erfinden Sie keine.
<!-- /internal -->
 Die öffentliche Erklärung steht unter /um-identifier. Die kanonische Adresse ist https://id.biographylibrary.org/ gefolgt von der Kennung. Eine ausgegebene Kennung antwortet für immer. Ist die Biografie nicht einsehbar, sagt die Seite, dass die Kennung existiert und der Inhalt nicht verfügbar ist. Das UM-Jahr gilt für Archivdaten (Veröffentlichung, Impressum, PDF-Kolophon, Fußzeile). Es ist nie ein Geburts- oder Sterbejahr.

## publication_review
<!-- public-title: Was beim Veröffentlichen geschieht -->

Nach dem Absenden liest eine automatische Prüfung den ganzen Text, der online gehen soll: Kapitel, Buchteile, Bildunterschriften, Namen. Sie sieht sich auch die Fotos an. Findet sie nichts zu melden, wird die Biografie von selbst veröffentlicht. Hat sie nur leichte Zweifel, kommt die Biografie zu Ihnen zurück: Sie sehen, um welchen Satz oder welches Foto es geht und warum, und können es ändern und erneut senden oder darum bitten, dass eine Person sie so liest, wie sie ist. Hatte eine Person bereits Änderungen verlangt, bestätigt auch eine Person die Korrektur. Gibt es etwas Ernsteres, schlägt die Prüfung fehl oder ist sie nicht sicher, liest eine Person den Text und entscheidet. In beiden Fällen wird in der Zwischenzeit nichts veröffentlicht. Schwere Erinnerungen, die sachlich erzählt sind, etwa Krieg, Krankheit, Trauer oder erlittene Gewalt, sind kein Grund, eine Biografie anzuhalten.

Der Fall geht an jemanden, der die Sprache des Textes liest. Sie erhalten zu Beginn und am Ende der Prüfung eine E-Mail und eine Benachrichtigung in Ihrer Sprache. Sind Änderungen nötig, sehen Sie den Grund, und der Text lässt sich wieder bearbeiten. Ist niemand verfügbar, der die Sprache liest, kann die prüfende Person den Text im Notfall automatisch übersetzen lassen, nur um zu entscheiden: Die Übersetzung wird nicht veröffentlicht.

Aus der PDF-Prüfung können Sie mit «Zurück zum Schreiben» weiterschreiben: Der Text bleibt unverändert und die PDF-Prüfung beginnt von vorn. Eine Übersetzung lässt sich auch nach der Veröffentlichung löschen; das Original und seine Fotos bleiben unberührt. Eine vom Team gesperrte Biografie kann weder eingereicht noch veröffentlicht werden, bis die Sperre aufgehoben ist.

Meldungen und Einspruch. Wenn jemand Ihre veröffentlichte Biografie meldet, erhalten Sie einen Hinweis, ohne Angaben dazu, von wem die Meldung stammt. Ist die Meldung sehr schwerwiegend, verschwindet die Biografie sofort aus dem Katalog, bis eine Person entscheidet: Keine Meldung entfernt sie von selbst. Verlangt eine Person Änderungen oder entfernt sie die Biografie, sehen Sie den Grund und können innerhalb von 14 Tagen nach der Entscheidung einmal Einspruch erheben. Nach einer solchen Entscheidung bestätigt immer eine Person den neuen Text.

<!-- internal -->
Prüfliste (/admin/review): Jede Biografie im Status under_review ist sichtbar, mit Grund (markiert, leichte Zweifel mit erbetener Prüfung, Fotos nicht geprüft, Prüfung fehlgeschlagen, Text geändert, unvollständig), zuständiger Person und Hinweis, wenn niemand die Sprache liest. «Prüfung wiederholen» prüft den aktuellen Text erneut und veröffentlicht ihn, wenn er besteht. Prüfsprachen werden unter Verwaltung, Benutzer gesetzt; sonst zählt die Profilsprache. Ein Fall wird nie der Autorin oder dem Autor der Biografie zugewiesen. Erinnerungen an Tag 7, 21 und 28, danach wöchentlich. Eine Prüfung ohne offenen Fall erhält nach zwei Stunden einen durch die tägliche Aufgabe.
Weg über die Autorin oder den Autor: nur Schweregrad 1, kein früherer Fall bei einer Person, höchstens zwei Rückgaben, dann entscheidet eine Person (Tabelle publication_author_checks, Hinweis im Editor). Notübersetzung: auf der Leseseite, nur für Teammitglieder, die die Sprache nicht lesen; liest sie jemand, erscheinen die Namen und eine Bestätigung ist nötig; jede Verwendung wird im Fall vermerkt.
Meldung der Stufe 1: Die Biografie wird suspended_pending_verification, ein Dokument wird nicht verlangt; eine Person entfernt oder veröffentlicht sie wieder aus dem Fall heraus. Eine Entfernung durch das Team ohne Meldung legt einen bereits entschiedenen Fall an (origin staff), damit Einspruch möglich ist.
Team: /admin/moderation hat Filter und Kennzeichnung für offene Einsprüche; an sie wird jede Woche erinnert. Nur Administratoren können einen Fall übernehmen, der jemand anderem zugeteilt ist. Eine eingefrorene Biografie muss vor der Genehmigung freigegeben werden. Eine überfällige Überarbeitung lässt sich unter Verwaltung, Biografien wieder öffnen: Die Autorin oder der Autor hat 30 weitere Tage.
<!-- /internal -->

## memorial_review_window
<!-- public-title: Die ersten 30 Tage für Gedenkbücher -->

Nur Gedenkbücher. Nach der ersten Veröffentlichung und erneut nach einer angenommenen Neuveröffentlichung bleibt ein öffentliches Gedenkbuch 30 Tage im Katalog mit dem Hinweis «In den ersten 30 Tagen». Eine Meldung ist während des Fensters möglich und bleibt danach für immer möglich. Autobiografien haben dieses Fenster nicht.

<!-- internal -->
Es gibt keinen Status provisional. Die 30 Tage sind das Datum provisional_until. Solange dieses Datum in der Zukunft liegt, bleibt der Hinweis. Die erste Veröffentlichung setzt das Fenster auf 30 Tage nach published_at. Eine angenommene Neuveröffentlichung setzt revised_at und ein neues 30-Tage-Fenster ab revised_at, ohne published_at zu ersetzen. Das erste Archivpaket eines Gedenkbuchs wird erst nach dem laufenden Fenster hinterlegt.
<!-- /internal -->

## book_structure_photos
<!-- public-title: Buchstruktur und Fotos -->

Buchstruktur-Panel: optionales Vorspann (Widmung, Epigraph, Vorwort) und Nachspann (Epilog, Danksagungen, Credits) für PDF. Notizen & To-Do: privates Notizbuch, nicht exportiert. Fotos: JPG/PNG/WEBP bis 20 MB je Foto (der Server verkleinert und komprimiert sie und entfernt Standort und andere versteckte Daten), max. 15 Galerie-Fotos, Bildunterschriften, per Drag & Drop sortieren; im Online-Leser und PDF-Galerie nach dem letzten Kapitel.

## import_export
<!-- public-title: Importieren und exportieren -->

Text oder Audio importieren ist immer sichtbar, direkt vor Exportieren. .txt, .rtf oder .docx werden auf die Seite eingefügt oder hochgeladen; eine .txt-, .rtf- oder .docx-Datei darf bis zu 5 MB groß sein. Ein digitales PDF, dessen Text sich auswählen lässt, wird ebenfalls angenommen, bis 30 MB und 1000 Seiten. Zuerst wird gefragt, ob das Originalcover behalten werden soll. Wenn ja, ist dieses Bild Seite 1 des erzeugten PDF. Weicht die Form von der Buchseite ab (176×250 mm), wird es nicht gestreckt: es bleibt mittig mit einem beigen Rand, derselben Farbe wie die Rückseite. Passt die Form schon, füllt es die Seite. Fett, Kursiv und Titel bleiben nur, wenn die PDF-Schrift sie noch verzeichnet. Überschriften werden Kapitel. Text ohne Überschriften bleibt ganz. Der Innenteil wird neu als Text gesetzt, nicht als Foto der Seiten. Ist das PDF nur ein Foto oder ein Scan, wird das klar gesagt, ohne Schrifterkennung zu versprechen. Ist schon Text da, erscheint die Frage, ob er ersetzt oder der neue Text unten angefügt wird. Nichts ist vorausgewählt. Text oder Audio importieren ist immer sichtbar, direkt vor Exportieren. Export ist PDF, Word und Text der ganzen Seite. Die exportierte Datei gehört Ihnen.

Der Import behält den Text vor der ersten Überschrift, Zeilenumbrüche, Umlaute und Akzente älterer Textdateien und, aus .rtf-Dateien, Fett, Kursiv und Überschriften. Fotos in einer Word-Datei werden nicht importiert, ein Hinweis sagt es Ihnen: Fügen Sie sie unter Fotos hinzu. PDF- und Word-Dateien enthalten Widmung, Vorwort und die anderen aktivierten Teile des Buches, mit Datumsangaben in der Sprache des Textes. Die Schrift des Buches enthält weder Emojis noch Schriften wie Japanisch oder Arabisch: Bevor Sie das PDF erstellen, nennt das Fenster die Zeichen, die fehlen werden; online und in den Word- und Textdateien bleiben sie erhalten. Kann ein Foto nicht heruntergeladen werden, wird das Buch nicht erstellt und eine Meldung erklärt den Grund. Die Rückseite nennt die gewählte Lizenz oder «Alle Rechte vorbehalten», wenn Sie keine gewählt haben.

«Audioaufnahme auswählen» nimmt eine Sprachnachricht oder eine ausserhalb der App gemachte Aufnahme an: die gängigsten Formate von Telefonen (M4A, MP3, WAV, OGG, AMR und andere), bis zu 2 Stunden und 300 MB, jeweils eine. Eine lange Aufnahme wird in den Pausen geteilt, in Text umgewandelt und als Vorschau gezeigt, bevor Sie sie der Seite hinzufügen. In «Erzählen» macht unter jeder Frage «Eine vorhandene Aufnahme verwenden» dasselbe, und der Text kommt zu diesem Thema. Unser Server in der Schweiz wandelt die Datei um und löscht sie gleich danach; Infomaniak macht daraus den Text. Die KI-Funktionen müssen eingeschaltet sein. Wird der Import nach der Umwandlung unterbrochen, setzen Sie ihn im Importfenster fort, ohne die Datei erneut auszuwählen.

Dateien einer veröffentlichten Biografie. Das endgültige PDF, die Textdatei und die Word-Datei entstehen gleich nach der Veröffentlichung, weil sie erst dann ein Datum und eine dauerhafte Adresse haben: Das kann einige Minuten dauern. Sie öffnen sich nur für Personen, die die Biografie lesen dürfen. Wird die Biografie privat, wieder zum Entwurf oder gelöscht, öffnet der Link sie nicht mehr.

Der Name im Datenblatt. Die letzte Seite des Buches und die aufbewahrten Dateien enthalten ein Datenblatt mit dem Namen der Person. In einer Autobiografie ist es der Name des Autors, in einem Memorial die Person, an die erinnert wird. Um Ihren Namen anders zu schreiben, öffnen Sie Werkzeuge, Meine Angaben: Der Buchtitel ändert sich nicht.

## translations
<!-- public-title: Übersetzungen -->

Eine Autorin oder ein Autor kann eine veröffentlichte Biografie in eine andere Sprache übersetzen. Die Übersetzung schreibt die Autorin oder jemand Vertrauenswürdiges: Biography Library übersetzt nicht automatisch und korrigiert den übersetzten Text nicht. Start nur bei veröffentlichtem Original, eine Übersetzung pro Sprache. Menü Werkzeuge → Übersetzen: die Sprache beginnt leer. Import einer fertigen Datei, Kopie des Originals oder leere Seite. Ein noch identischer Text lässt sich nicht einreichen. Im Editor weder Grammatikprüfung noch Echo. Sichtbarkeit und Lizenz folgen dem Original. Cover und Fotos sind die des Originals; Bildunterschriften der Übersetzung schreibt man unter Werkzeuge → Fotos: zu jedem Galeriefoto sehen Sie die Originalunterschrift und schreiben die übersetzte; ohne übersetzte Unterschrift erscheint das Foto ohne Unterschrift. Die UM-Kennung auf den Ausgaben ist die des Originals.

## rights_chapters
<!-- public-title: Rechte und spätere Kapitel -->

Autor behält Urheberrecht; Plattform nur Verwahrer. Kein kommerzielles KI-Training bei privaten oder nur mit Link sichtbaren Biografien. Autobiografie-Kapitel: nach erster Veröffentlichung neues Kapitel frühestens nach 365 Tagen; veröffentlichte Kapitel unveränderlich. Nach Tod des Autors eingefroren; Familie kann separate verknüpfte Biografien mit eigenen Konten schreiben. Biografien Verstorbener: nur direkte Familie. Gedenkbücher haben ein 30-Tage-Fenster nach Veröffentlichung (siehe «Die ersten 30 Tage für Gedenkbücher»); eine Meldung bleibt für immer möglich.

<!-- internal -->
Siehe memorial_review_window: 30 Tage über provisional_until, kein Status provisional.
<!-- /internal -->

## faq
<!-- public-title: Häufig gestellte Fragen -->

FAQ: Ein Konto = eine Biografie (Autobiografie ODER Gedenkbuch). Eine weitere? Separates Konto mit anderer E-Mail. Neue Konten stehen auf der Warteliste und sehen nur das Anmeldedatum, nie die Wartenummer. Keine Biografie eines lebenden Freundes. Notizen sind privat und werden nicht exportiert. Die Biografie ist eine einzige Seite. Echo steht darunter; der schwarze Streifen blendet den Chat aus. Keine festen Lebenskapitel und kein Freitextmodus. Text oder Audio importieren ist immer sichtbar, direkt vor Exportieren, und nimmt Word oder PDF an: Überschriften werden Kapitel. Exportieren umfasst die ganze Seite. Die Überprüfung blockiert nur, wenn die Seite leer ist. Nach dem Tod ist die Autobiografie eingefroren. Jede Biografie hat eine dauerhafte UM-Kennung. Öffentliche Gedenkbücher in den ersten 30 Tagen bleiben im Katalog. Kein kommerzielles KI-Training auf dem Archiv.

## offline_manual
<!-- public-title: Dieses Handbuch offline nutzen -->

Sie können dieses Handbuch unter Hilfe in der Fußzeile der Website oder im Editormenü herunterladen. Die Datei ist ein Markdown-Dokument, das Sie auf dem Computer öffnen oder in jeden KI-Assistenten laden können. Es beschreibt, wie Biography Library funktioniert. Es ersetzt weder die Datenschutzerklärung noch die Nutzungsbedingungen.
