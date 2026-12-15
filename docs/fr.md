# Tanlib Niort

Disponibilité en direct des vélos en libre-service Tanlib à Niort : vélos et bornes libres de chaque station.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Tanlib Niort** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

L'intégration lit le flux public des vélos Tanlib (cloud, sans compte ni clé d'API, France uniquement). Dans l'onglet **Configuration**, réglez l'intervalle de rafraîchissement (une minute minimum) et le seuil « peu de vélos », puis utilisez **Tester le flux Tanlib** pour vérifier la connexion.

## Utilisation

Lancez une recherche : chaque station du réseau est proposée comme un appareil avec deux capteurs, **Vélos disponibles** et **Bornes libres**. Ajoutez les stations que vous utilisez à vos tableaux de bord.

## Scènes et tableaux de bord

**Déclencheurs** : _Peu de vélos dans une station_ (une station descend au seuil ou en dessous) et _Station pleine_ (plus de borne libre). Les deux se filtrent sur une station et fournissent le nom, les vélos et les bornes comme variables. **Action** : _Lire la disponibilité d'une station_ renvoie le nom, les vélos, les bornes et l'ouverture de la station. **Widget** : _Vélos Tanlib_ affiche en direct les vélos et bornes de la station choisie dans ses réglages, et les totaux du réseau.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-tanlib-niort/issues).
