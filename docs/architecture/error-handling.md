# Gestion des erreurs et notifications

La gestion centralisée des erreurs et notifications est intégrée à l'application standalone Angular. Les erreurs attendues reçoivent un message utilisateur générique et localisé ; les détails bruts du serveur ne sont pas affichés. L'application n'intègre aucun outil de suivi distant : les erreurs ne sont envoyées ni à GlitchTip ni à Sentry.

## Architecture actuelle

- `Api` laisse les erreurs HTTP passer par l'intercepteur existant, puis les traite une fois les tentatives de reprise terminées.
- `ErrorHandlingService` classe les `ApiError`, choisit un message sûr et notifie l'utilisateur. Les erreurs réseau, délais dépassés, réponses invalides et erreurs serveur reçoivent une notification d'erreur ; les erreurs 4xx attendues, y compris les validations `422` et conflits `409`, sont signalées comme avertissements.
- `ApplicationErrorHandler` traite les exceptions Angular inattendues avec une notification critique. La console reçoit l'erreur complète en développement et seulement un message générique en production ; les échecs de démarrage suivent la même règle.
- `NotificationService` centralise les notifications PrimeNG Toast, leurs durées, la suppression temporaire des doublons et les notifications critiques persistantes. Les toasts PrimeNG fournissent les rôles d'accessibilité et les commandes de fermeture.

## Confidentialité

Les erreurs techniques ne sont pas transmises à un service distant. Les messages techniques ne doivent pas être affichés à l'utilisateur, ni écrits dans la console en production ; les notifications utilisent des textes génériques et les réponses brutes du serveur ne sont pas exposées. Si un outil de suivi est envisagé ultérieurement, il faudra réévaluer son utilité, sa configuration et les données envoyées.

## Erreurs métier et validation

Les erreurs HTTP `422` et `409` sont reconnues comme erreurs métier attendues et reçoivent des messages génériques sûrs. L'application ne contient pas encore de formulaire ni de règles métier propres à un domaine : le détail des champs invalides et les messages spécifiques devront être définis au point d'usage lorsqu'une fonctionnalité en ajoutera :

- afficher les erreurs de validation au plus près du champ concerné, les associer au contrôle avec `aria-describedby` et ne pas envoyer une notification globale pour chaque champ invalide ;
- représenter les refus métier attendus par des messages français explicites et sûrs au point d'usage, via `NotificationService` pour les erreurs globales ; ne jamais afficher directement le texte brut de l'API ;
- réserver le gestionnaire global aux erreurs techniques inattendues ; ne pas signaler les erreurs de saisie ou les refus métier normaux comme des incidents techniques ;
- ne pas inclure de valeur saisie, donnée personnelle ou détail de réponse serveur dans une notification ou un message de journalisation.
