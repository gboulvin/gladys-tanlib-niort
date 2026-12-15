# Tanlib Niort

Live-Verfügbarkeit der Tanlib-Leihräder in Niort: freie Räder und freie Plätze jeder Station.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Tanlib Niort** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: die Integration erscheint in der Liste.

## Konfiguration

Die Integration liest den öffentlichen Tanlib-Feed (Cloud, ohne Konto und API-Schlüssel, nur Frankreich). Stellen Sie im Tab **Konfiguration** das Aktualisierungsintervall (mindestens eine Minute) und die Schwelle für „wenige Räder“ ein und prüfen Sie die Verbindung mit **Tanlib-Feed testen**.

## Verwendung

Starten Sie eine Suche: jede Station des Netzes wird als Gerät mit zwei Sensoren angeboten, **Verfügbare Räder** und **Freie Plätze**. Fügen Sie die genutzten Stationen Ihren Dashboards hinzu.

## Szenen und Dashboards

**Auslöser**: _Wenige Räder an einer Station_ (eine Station fällt auf die Schwelle oder darunter) und _Station voll_ (kein freier Platz mehr). Beide lassen sich auf eine Station filtern und liefern Stationsname, Räder und Plätze als Variablen. **Aktion**: _Verfügbarkeit einer Station abrufen_ liefert Name, Räder, Plätze und ob die Station geöffnet ist. **Widget**: _Tanlib-Leihräder_ zeigt live die Räder und Plätze der in den Einstellungen gewählten Station sowie die Summen des Netzes.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-tanlib-niort/issues).
