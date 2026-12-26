# Vérifier hors ligne les marqueurs de navigation du tutoriel

Base de comparaison sur `master` au commit `1e74f5edf1f7a72f8a85731a65379578355805f9`. Le 26 décembre 2026, capacité `web-static-page-contract` vérifiée sur Agent Toolkit 0.11.1 au commit `523e0e49f1f8b31658f267d4bbf9733318e4a02c`. Contrôle local facultatif avec Git et un clone privé autorisé. Aucun accès privé requis dans la CI publique.

## Reproduire depuis la racine

```powershell
$env:AGENT_TOOLKIT_DIR = 'D:\chemin\agent-toolkit'
node --test tools/check-toolkit.mjs
```

Avec Node 22+ et Git, la commande lit le catalogue du commit et vérifie que le module local correspond à ses octets après normalisation CRLF. Le profil cible les fichiers sources, sans installation d’Angular. Il compare le point de montage, la barre de navigation, les liens utilisateurs et tâches, les routes déclarées et la redirection.

Sous Windows avec Node 24.22.3, les trois fichiers requis et les neuf marqueurs de quatre fichiers sont présents. Quatre profils altérés et un chemin absent déclenchent les échecs attendus. Les six tests du contrat commun passent. Aucun ancien contrôle statique équivalent ni CI de projet constatés. Aucun changement de src, package.json ou du verrou v1 (objet Git `7886c948c292f5fc322e530b13a24457b87253e2`).

Ce test textuel ne démontre ni le routage Angular ni la compatibilité de ses anciennes dépendances. Aucun appel de démonstration, build Angular, Karma ou Protractor. Conserver les [commandes historiques](docs/ANGULAR_CLI_ORIGINAL.md) et leur environnement distinct. Pour revenir au fonctionnement antérieur, ignorer cette commande.

## Maintenance

Le profil reste dans ce dépôt. Aucun changement de l’outil générique. Conserver les deux commandes, vérifier le catalogue, les tests et les écarts avant un changement de SHA. Aucune synchronisation automatique. La réversion de la PR retire uniquement le contrôle optionnel et sa documentation.
