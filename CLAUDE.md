# Tetris

Tetris simple en HTML, CSS et JavaScript, sans dépendance ni étape de build.
Ce projet sert aussi à apprendre Git et GitHub.

- Jeu en ligne : https://dubseb.github.io/Tetris/
- Dépôt (public) : https://github.com/DubSeb/Tetris

## Communication

- Répondre en français, avec des mots simples.
- Expliquer brièvement chaque nouvelle notion ou commande Git.

## Méthode de travail

- Chaque nouveauté suit le cycle : issue → branche → commit → pull request → merge.
- Ne pas travailler directement sur `main` : chaque push sur `main` met à jour le site (GitHub Pages).
- Claude écrit le code et fait les commits ; les push et les pull requests se font avec GitHub Desktop et sur github.com.
- Messages de commit courts, en français.
- Le dépôt est public : ne jamais y mettre de mot de passe, de clé ni d'information personnelle.

## Code

- `index.html` : la page ; `style.css` : l'apparence ; `tetris.js` : les règles du jeu.
- Noms de variables et de fonctions, commentaires et textes en français.
- Garder le code simple et lisible pour une personne qui débute.

## Tester

Node n'est pas installé. Lancer un serveur local, puis jouer dans le navigateur :

```bash
ruby -run -e httpd -- . -p 8123 -b 127.0.0.1
```

Vérifier les déplacements, la rotation, l'effacement des lignes, la pause et la fin de partie.
