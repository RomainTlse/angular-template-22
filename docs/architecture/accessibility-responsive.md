# Audit responsive et accessibilité

## Périmètre

Les contrôles couvrent les pages présentes dans le template : accueil (`/`), À propos (`/a-propos`) et page introuvable. Ils vérifient également le layout, la navigation latérale/son tiroir mobile, le lien d'accès au contenu et les thèmes clair et sombre. Les formulaires métier, tableaux et dialogues qui ne sont pas encore présents seront audités lorsqu'ils seront ajoutés.

Les breakpoints restent centralisés dans `src/styles/tailwind.css` : `sm` 640 px, `md` 820 px, `lg` 1080 px et `xl` 1280 px. L'audit ne redéfinit pas ces valeurs.

## Vérifications automatisées

Lancer les tests navigateur avec `npm run test:e2e`. `tests/accessibility-responsive.spec.ts` vérifie :

- les trois routes à 320 × 740, 390 × 844, 667 × 375 (mobile paysage), 768 × 1024, 819 × 900, 820 × 900, 1024 × 768 et 1440 × 900 pixels CSS ;
- l'absence de débordement horizontal non intentionnel et la présence du menu adapté de part et d'autre du breakpoint de 820 px ;
- les parcours clavier du lien « Aller au contenu » et du tiroir mobile, y compris fermeture par Échap et restitution du focus ;
- les règles automatisables axe-core associées à WCAG 2.0 A/AA, WCAG 2.1 A/AA, WCAG 2.2 AA et aux bonnes pratiques, sur les trois routes en thèmes clair et sombre et dans le tiroir mobile ouvert.

Résultat sur Chromium : les scénarios passent et axe ne rapporte aucune violation dans ces états rendus. La suite Playwright est également exécutée par GitHub Actions sur Chromium et Firefox.

La largeur de 320 px CSS vérifie un layout étroit et couvre notamment le cas d'une fenêtre fortement agrandie ; elle ne remplace pas un essai réel du zoom navigateur. Les vérifications de contraste de la palette sont aussi exécutées par `scripts/design-tokens.test.mjs`, en complément des scans axe des pages rendues.

## Vérifications manuelles et limites

Les tests automatisés ne certifient pas la conformité WCAG 2.2 AA. Ils ne remplacent pas une revue humaine des parcours, du contenu, de l'ordre de lecture ou de l'expérience avec un lecteur d'écran.

- Vérifications manuelles rapportées : le zoom réel à 200 % reste lisible sur l'accueil ; à 400 %, l'accueil, À propos et la page 404 restent utilisables sans coupure gênante. Le navigateur utilisé pour ces essais n'a pas été consigné.
- Vérification avec Orca 48.1 sous KDE/Wayland : le lecteur annonce les éléments parcourus, le menu mobile est utilisable au clavier et sa fermeture par Échap restitue le focus au bouton ; les titres et la zone principale des pages À propos et 404 sont annoncés clairement. Le navigateur utilisé n'a pas été consigné.
- Vérification manuelle de la préférence KDE de réduction des animations : les animations sont réduites de manière acceptable et les commandes ainsi que le focus restent fonctionnels.
- Refaire l'audit quand de nouvelles pages, formulaires, tableaux, dialogues ou autres composants interactifs seront ajoutés.

L'absence de violations axe sur les pages actuelles est un résultat limité aux routes, thèmes, composants et tailles testés ; elle ne constitue pas une déclaration de conformité globale.
