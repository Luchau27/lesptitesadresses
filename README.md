# Fabulous ✨ restos & glaciers

La carte de nos restos et glaciers préférés, notés sur 100. East High edition 🏀

## Mettre le site en ligne (une seule fois)

1. Sur GitHub, crée un dépôt **public**, par exemple `fabulous`.
2. Dans le dépôt : **Add file › Upload files**, glisse **tout le contenu** de ce dossier (y compris les dossiers `css`, `js`, `data`, `lib`, `fonts`, `photos`), puis **Commit changes**.
3. **Settings › Pages** : Source = *Deploy from a branch*, Branch = `main`, dossier `/ (root)`, puis **Save**.
4. Une à deux minutes plus tard, le site est en ligne sur `https://TON-PSEUDO.github.io/fabulous/`.

Astuce téléphone : ouvre le lien dans Safari ou Chrome, puis « Ajouter à l'écran d'accueil ». Le site s'ouvre alors comme une appli.

## Enregistrer les ajouts et les photos dans GitHub

Sans réglage, ce que tu ajoutes reste sur l'appareil où tu l'as fait. Pour que tout soit enregistré dans le dépôt et visible partout :

1. Va sur <https://github.com/settings/personal-access-tokens/new>.
2. Nom : `fabulous`. Expiration : la plus longue proposée.
3. **Repository access** › *Only select repositories* › ton dépôt `fabulous`.
4. **Permissions** › *Repository permissions* › **Contents** : *Read and write*.
5. **Generate token**, puis copie le jeton (`github_pat_…`).
6. Sur le site, touche le petit nuage ☁️ en haut à droite, colle le jeton et clique **Tester et enregistrer**.

À faire une fois par appareil (téléphone, ordinateur). Le jeton reste sur l'appareil.
La pastille du nuage indique l'état : verte = tout est enregistré sur GitHub, jaune = envoi en cours, rose = sur cet appareil seulement, rouge = problème.

Ensuite, chaque ajout, note, date ou photo crée automatiquement un petit commit dans le dépôt
(`data/lieux.json` pour la liste, `photos/` pour les souvenirs, compressés à environ 300 Ko).

## Utilisation

- **+ Ajouter une adresse** : tape le nom du lieu ou l'adresse. Tu peux aussi coller un lien Google Maps complet, ou toucher la carte. L'épingle jaune se fait glisser pour être pile au bon endroit.
- **Clic sur un lieu** : note sur 100, date de visite, photos souvenirs, lien « Ouvrir dans Google Maps ».
- **Filtres** : Tout / Restos / Glaciers.
- **🏆** : le classement d'East High (restos, glaciers ou tout).
- **📍 N à placer** : les lieux importés sans position. « Tout placer automatiquement » les cherche, puis tu valides ceux en pointillés.
- Le petit 📷 sur une épingle signale qu'il y a des photos souvenirs.

Paliers de notes : 95+ Breaking Free 🌟 · 85+ Fabulous ✨ · 75+ Bop to the Top 💃 · 65+ Get'cha Head in the Game 🏀 · 50+ Stick to the Status Quo 😐 · moins de 50 Gotta Go My Own Way 💔

## Bon à savoir

- Avec GitHub Pages gratuit, le dépôt est public : la carte et les photos sont visibles par toute personne qui a le lien. Seul le détenteur du jeton peut modifier.
- La recherche d'adresse et le fond de carte viennent d'OpenStreetMap (Photon, CARTO). Si un lieu n'est pas trouvé, ajoute la ville dans la recherche ou touche la carte.
- Les liens courts Google Maps (`maps.app.goo.gl/…`) ne contiennent pas la position : ouvre-les d'abord, puis copie l'adresse complète de la page.
- Sauvegarde : ☁️ › « Exporter les lieux (JSON) ».

## Personnaliser

- Couleurs : début de `css/style.css` (variables `--p50` à `--p800`).
- Noms et seuils des paliers : `TIERS` au début de `js/app.js`.
- Ajouter des lieux à la main : `data/lieux.json`. Seuls `type` (`resto` ou `glacier`), `nom` et `note` sont nécessaires ; `ville` ou `adresse` aident au placement automatique.

```json
{ "type": "glacier", "nom": "Mon glacier", "ville": "Marseille", "note": 88 }
```
