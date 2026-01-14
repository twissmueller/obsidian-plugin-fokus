# Cleanup
Benenne das Plugin nach "Focus" um.
Entferne den Beispielcode aus main.

# Command Palette
Es soll in der Command-Palette einen Befehl geben der den Focus-Modus aktiviert.
Wenn der Focus-Modus aktiv ist, soll dieser Befehl den Modus deaktivieren.

# Focus Modus
Wenn der Focus-Modus aktiv ist, soll die nur aktuelle Notiz im Vollbild angezeigt werden.
Alle anderen Notizen sollen ausgeblendet werden.
Alle anderen Ansichten der Benutzeroberfläche sollen auch ausgeblendet werden.

# Layout
Wenn mehrere Tabs geöffnet wurden muss die Notiz die im Fokus-Modus angezeigt wird immer am oberen Rand der Ansicht angezeigt werden.
Wenn beispielsweise drei Tabs nebeneinander geöffnet wurden und die mittlere Notiz im Fokus-Modus angezeigt werden soll, dann darf kein Abstand zum oberen Rand der Ansicht bestehen.

# Bugfix
Bitte fixe den folgenden Bug: Wenn ich mehrere Notizen in mehreren Tabs nebeneinander geöffnet wurde, werden nicht alle Notizen korrekt im Fokus-Modus angezeigt.
Es werden zwar alle anderen UI-Elemente ausgeblendet, aber Notizen in Tabs weiter rechts haben im Fokus-Modus einen Abstand nach oben.
Überprüfe ob im aktiven Fokus-Modus eventuell mehrere Fenster oder Bereiche angezeigt werden, denn für die Tabs rechts vom ersten Tab links werden weiterhin leere Bereiche oberhalb des Seitentitels angezeigt.

# Readable Line Length
Wenn Editor-Options die Einstellung "Readable Line Length" deaktiviert ist, soll die Notiz im Fokus-Modus auf eine Zeichenlänge von 80 begrenzt werden.
Der Inhalt soll mittig im Editor angezeigt werden.
Der Seitentitel soll innerhalb des 80-Zeichen-Bereichs linksbündig angezeigt werden.

# Layout Changes
In der Notizansicht im Fokus-Modus, soll oben ein Abstand eingefügt wird.
Der Abstand soll groß genug sein, um den Seitentitel nicht mit der macOS-Titelleiste oder Fensterkontrollen überlappen zu lassen.
Der Seitentitel soll linksbündig angezeigt werden.

# Bugfix
Der Seitentitel wird noch zentriert angezeigt, soll aber auch linksbündig in Relation zum Inhalt angezeigt werden.

# Projektname
Das Projekt bzw. das Plugin soll "Fokus" heißen.

# Plugin-Beschreibung
Passe die Beschreibung des Plugins an damit dort in einem kurzen Satz etwas sinnvolles steht.

# Readable Line Length Override-Setting
Die Obsidian Einstellung "Readable Line Length" soll nun anders gehandhabt werden.
Der User soll in den Plugin-Einstellungen folgendes festlegen können ob das von Obsidian bereitgestellte Setting überschrieben werden soll.
- Wenn das Boolean-Setting gesetzt ist, dann soll es sich so verhalten, als ob das Setting aktiv ist, unabhängig von den Obsidian-Einstellungen.
- Wenn das Boolean-Setting nicht gesetzt ist, dann soll es sich so verhalten, als ob das Setting deaktiviert ist.
Wenn das Obsidian- und das Plugin-Setting deaktiviert sind, dann soll die 80-Zeichen Beschränkung aufgehoben werden.
Wenn der Fokus-Modus aktiv ist und die Einstellung "Readable Line Length" ebenfalls, so soll der Seitentitel in Relation zum Text linksbündig angezeigt werden.

# Bugfix
Wenn das Obsidian-Setting für "Readable Line Length" nicht gesetzt wurde aber in Plugin-Setting schon, dann soll die Notiz so angezeigt werden als ob "Readable Line Length" aktiv wäre.
