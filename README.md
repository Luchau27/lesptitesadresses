# Fabulous · les p'tites adresses

La carte de nos restos et glaciers préférés, notés sur 100. East High edition.

Site en ligne : <https://luchau27.github.io/lesptitesadresses/>

## Mettre à jour le site

Dans le dépôt : **Add file › Upload files**, glisse les fichiers (ils restent tous à la racine et remplacent les anciens), puis **Commit changes**. Une à deux minutes plus tard, recharge la page avec **Cmd + Maj + R** (Mac) ou **Ctrl + Maj + R** (PC).

Ne remplace pas `lieux.json` par une ancienne copie : c'est là que sont enregistrés tes lieux.

## Sur le téléphone

- Lien direct : <https://luchau27.github.io/lesptitesadresses/>
- Lien qui ouvre le guide « Ajouter à l'écran d'accueil » : <https://luchau27.github.io/lesptitesadresses/?installer>
  (c'est ce lien qui est dans le QR code « Ajouter à mon téléphone »). Le guide s'ouvre aussi avec le petit bouton téléphone en bas à gauche de la carte, ou dans le nuage › « Sur mon écran d'accueil ».
- Pour qu'un téléphone puisse lui aussi enregistrer (ajouts, photos) : sur l'ordi déjà relié, nuage › « Relier mon téléphone », puis scanne le code affiché. Ce code contient le jeton : il n'est jamais imprimé ni enregistré, et disparaît quand on ferme la fenêtre. Sur iPhone, ajoute Fabulous à l'écran d'accueil dans l'heure qui suit : la liaison passe dans l'icône.
- Sur Android avec Chrome, un bouton « Installer Fabulous » apparaît dans le guide dès que Chrome l'autorise (après un premier passage d'une trentaine de secondes sur le site). Sur iPhone, Apple impose de passer par le bouton Partager : le guide montre les trois gestes.
- `sw.js` permet l'installation et garde une copie du site pour l'ouvrir sans connexion (le fond de carte, lui, a besoin d'internet).

## Enregistrer les ajouts et les photos dans GitHub

Sans réglage, ce que tu ajoutes reste sur l'appareil où tu l'as fait. Pour que tout soit enregistré dans le dépôt et visible partout :

1. Va sur <https://github.com/settings/personal-access-tokens/new>.
2. Nom : `fabulous`. Expiration : la plus longue proposée.
3. **Repository access** › *Only select repositories* › `lesptitesadresses`.
4. **Permissions** › *Repository permissions* › **Contents** : *Read and write*.
5. **Generate token**, puis copie le jeton (`github_pat_…`).
6. Sur le site, touche le nuage en haut à droite, colle le jeton et clique **Tester et enregistrer**.

À faire une fois par appareil (téléphone, ordinateur). Le jeton reste sur l'appareil.
La pastille du nuage indique l'état : verte = tout est enregistré sur GitHub, jaune = envoi en cours, framboise = sur cet appareil seulement, rouge = problème.

Chaque ajout, note, date ou photo crée ensuite un petit commit dans le dépôt
(`lieux.json` pour la liste, dossier `photos/` pour les souvenirs, compressés à environ 300 Ko).

## Utilisation

- **Ajouter une adresse** : tape le nom du lieu ou l'adresse. Tu peux aussi coller un lien Google Maps complet, ou toucher la carte. L'épingle se fait glisser pour être pile au bon endroit.
- **Clic sur un lieu** : note sur 100, date de visite, photos souvenirs, lien Google Maps.
- **Filtres** : Tout / Restos / Glaciers.
- **Trophée** : le top d'East High (restos, glaciers ou tout).
- **N à placer** : les lieux sans position. « Tout placer » cherche d'abord l'adresse exacte (Base Adresse Nationale), puis le lieu par son nom (OpenStreetMap), et à défaut le centre de la ville. Les points incertains sont en pointillés : ouvre-les pour valider ou ajuster.
- Le petit appareil photo doré sur une étiquette signale qu'il y a des souvenirs.

Paliers de notes : 95+ Breaking Free · 85+ Fabulous · 75+ Bop to the Top · 65+ Get'cha Head in the Game · 50+ Stick to the Status Quo · moins de 50 Gotta Go My Own Way

## Bon à savoir

- Avec GitHub Pages gratuit, le dépôt est public : la carte et les photos sont visibles par toute personne qui a le lien. Seul le détenteur du jeton peut modifier.
- Recherche : adresses via la Géoplateforme de l'IGN (Base Adresse Nationale), lieux via OpenStreetMap (Photon). Fond de carte OpenStreetMap.
- Les liens courts Google Maps (`maps.app.goo.gl/…`) ne contiennent pas la position : ouvre-les d'abord, puis copie l'adresse complète de la page.
- Sauvegarde : nuage › « Exporter les lieux (JSON) ».

## Personnaliser

- Couleurs : début de `style.css` (`--fram` framboise, `--kraft` papier, `--rideau` rouge, `--or` doré, `--pist` pistache).
- Noms et seuils des paliers : `TIERS` au début de `app.js`.
- Ajouter des lieux à la main : `lieux.json`. Seuls `type` (`resto` ou `glacier`), `nom` et `note` sont nécessaires ; `adresse` et `ville` servent au placement automatique.

```json
{ "type": "glacier", "nom": "Mon glacier", "ville": "Marseille", "note": 88 }
```
