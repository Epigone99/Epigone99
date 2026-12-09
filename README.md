<div align="center">

# E P I G O N E

**Étudiant en 1ʳᵉ année PGE à Epitech (Marseille) · C · CSFML · Systèmes · Machine Learning *from scratch***

<br />

[![Ouvrir le Portfolio](https://img.shields.io/badge/▶_OUVRIR_LE_PORTFOLIO_EN_DIRECT-c80e0e?style=for-the-badge&logoColor=white)](https://epigone99.github.io/EPIGONE/)

<br />

[![React](https://img.shields.io/badge/React_19-0d0d10?style=flat-square&logo=react&logoColor=c80e0e)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-0d0d10?style=flat-square&logo=typescript&logoColor=c80e0e)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-0d0d10?style=flat-square&logo=vite&logoColor=c80e0e)](https://vite.dev/)
[![C99 / WASM](https://img.shields.io/badge/C99_/_WASM_Ready-0d0d10?style=flat-square&logo=c&logoColor=c80e0e)](#moteur-c--webassembly)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0d0d10?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/baptiste-repaux-a57264368/)

</div>

---

## Aperçu

Portfolio interactif construit autour d'une **grille gravitationnelle temps réel** (Canvas 2D, modes *Attract / Repel* et ondes au clic), de **transitions façon terminal**, et de **projets Epitech & personnels testables directement dans le navigateur**.

### Sections & projets interactifs

| Dossier | Projet | Description |
| :--- | :--- | :--- |
| **Projets Graphiques** *(Epitech · CSFML)* | **`MY_HUNTER`** *(Cyber Hunter - 2077)* | Portage web fidèle de mon jeu de tir 2D en C/CSFML : spritesheets originaux, 3 types de drones (`Recon`, `Glitch`, `Heavy` blindé), décors évolutifs par niveau, combos vocaux, sons `.ogg` et mode **Sandevistan** (slow-motion). |
| **Ia_Beginner** *(Projet perso · ML en C)* | **`XOR`** | Mini réseau de neurones `2 → 16 → 1` codé de zéro en C (initialisation Xavier, sigmoïde, rétropropagation) — entraînement en 1 clic et test des entrées `A` et `B`. |
| **Ia_Beginner** *(Projet perso · ML en C)* | **`CIRCLE`** | Classifieur géométrique 2D (`x² + y² < 0.7²`) avec carte de décision interactive et **mode Terminal ASCII (`#` / `.`)**. |
| **Ia_Beginner** *(Projet perso · ML en C)* | **`M-MNIST`** *(WIP)* | Pad de dessin `28×28` prêt pour la reconnaissance de chiffres manuscrits + simulateur du parser CLI C (`0` / `84`). |

---

## Raccourcis clavier

* **`0` – `4`** : naviguer entre `Accueil`, `Projets Graphiques`, `Ia_Beginner`, `Parcours` et `Contact`
* **`Échap`** : remonter d'un dossier *(ou ouvrir le menu dans `My_Hunter`)*
* **`G`** : changer le mode du champ de gravité (`ATTRACT` / `REPEL` / `OFF`)
* **`Espace` / `S`** *(dans `My_Hunter`)* : activer le **Sandevistan** · **`M`** : couper/activer le son

---

## Lancer en local

```bash
npm install
npm run dev
```

Pour générer la version de production :

```bash
npm run build
```

### Moteur C / WebAssembly

Le dossier [`c-engine/`](./c-engine) contient le moteur neuronal C freestanding (`ia_wasm.c`). Si `emcc` ou `clang` + `wasm-ld` (`lld`) est installé :

```bash
npm run build:wasm
```

Le portfolio détecte automatiquement `public/ia_engine.wasm` et bascule sur le binaire C compilé (avec repli automatique sur le portage `Float32` fidèle si absent).

---

<div align="center">

Déployé automatiquement sur **GitHub Pages** via GitHub Actions · **[epigone99.github.io/EPIGONE](https://epigone99.github.io/EPIGONE/)**

</div>
