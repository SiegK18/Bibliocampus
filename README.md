# Biblio Campus

Application Android en React Native avec Expo pour la gestion des prêts d’une bibliothèque de campus.

## Analyse de l’énoncé

Le questionnaire du cours de Langage de programmation mobile (BAC4 GL, Université protestante de Lubumbashi) demande un projet Expo nommé **Expose_GL_Matricule1_Matricule2**, une authentification Firebase par e-mail, Google et GitHub, et cinq tables ou collections avec chacune son interface CRUD. L’énoncé accepte SQLite ou Firestore et demande de séparer les vues de la logique métier. Le groupe peut compter deux étudiants au maximum. La défense orale est individuelle.

Le sujet du PDF porte sur la gestion de projets agiles. Ce projet reprend les exigences techniques en les appliquant à une bibliothèque de campus. Firebase Authentication gère les comptes. SQLite stocke les fiches sur l’appareil et l’application les filtre par identifiant Firebase. Une installation sur un deuxième appareil démarre avec une base locale distincte.

## Les cinq tables

| Table | Données principales | Liens |
| --- | --- | --- |
| Catégories | Libellé | Une catégorie peut classer plusieurs livres |
| Auteurs | Nom complet | Un auteur peut être associé à plusieurs livres |
| Livres | Titre, auteur, catégorie | Chaque fiche représente un exemplaire prêtable |
| Lecteurs | Nom complet, matricule unique par compte | Un lecteur peut avoir plusieurs prêts |
| Prêts | Livre, lecteur, dates de prêt, d’échéance et de retour | Un livre peut avoir un seul prêt en cours |

Chaque rubrique permet d’ajouter, consulter, modifier et supprimer des fiches. Un prêt est en cours tant que la date de retour effectif est vide. Pour le rendre, ouvrez sa fiche et renseignez cette date. SQLite bloque les prêts actifs en double, les liens entre comptes et la suppression d’une fiche encore référencée.

## Configuration et lancement Android

Prérequis locaux — Node.js 20.19.4 ou supérieur compatible avec Expo SDK 54, npm, JDK 17, Android Studio avec le SDK Android et un téléphone Android ou un émulateur. Pour Google, utilisez un appareil avec les services Google Play. L’application nécessite une build de développement Expo pour intégrer les modules natifs Firebase et Google.

1. Ouvrez PowerShell dans ce dossier puis lancez `npm install`.
2. Dans Firebase, créez un projet et enregistrez l’application Android avec le package `com.bibliocampus.expose`. Activez **E-mail/Mot de passe**, **Google** et **GitHub** dans **Authentication → Sign-in method**.
3. Ajoutez dans Firebase les empreintes **SHA-1** et **SHA-256** de la clé utilisée pour signer votre build Android. Pour obtenir les empreintes, placez un premier `google-services.json` à la racine, lancez `npx expo prebuild --platform android`, puis exécutez `.\gradlew.bat signingReport` depuis le dossier `android`. Après l’ajout des empreintes et l’activation de Google, téléchargez de nouveau `google-services.json` et remplacez le fichier à la racine.
4. Copiez `.env.example` vers `.env`. Renseignez `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` avec l’identifiant du client OAuth de type **Application Web** du même projet Firebase. Dans `google-services.json`, ce client correspond à `client_type: 3` lorsqu’il est présent.
5. Pour GitHub, créez une **OAuth App** dans **Settings → Developer settings → OAuth Apps**. Copiez l’URL de rappel affichée par Firebase pour GitHub dans le champ **Authorization callback URL** de GitHub. Enregistrez le Client ID et le Client Secret dans Firebase Authentication.
6. Depuis la racine, relancez `npx expo prebuild --platform android` pour recopier la configuration Firebase dans le projet natif. Démarrez un émulateur ou branchez un appareil avec le débogage USB. Lancez `npm run android` pour compiler et installer. Pour redémarrer Metro lors des sessions suivantes, utilisez `npm start`.
7. Remplacez les marqueurs `Matricule1_Matricule2` par les matricules réels dans le slug Expo et adaptez le nom npm de la même façon en minuscules.

Pour la configuration des fournisseurs, voir [Expo et Firebase](https://docs.expo.dev/guides/using-firebase/), [Google sur Expo](https://docs.expo.dev/guides/google-authentication/) et [GitHub dans Firebase sur Android](https://firebase.google.com/docs/auth/android/github-auth).

## Architecture

### Compilation en ligne Expo EAS

`eas.json` contient deux profils Android : `preview` produit un APK autonome et `development` produit une build de développement qui utilise Metro. Le fichier `.easignore` exclut les dépendances et le projet natif généré localement ; Firebase est inclus pour la génération native sur le serveur Expo. Le Client ID Web Google est public et fourni dans les profils. Le secret OAuth GitHub reste uniquement dans Firebase.

La signature utilise `credentials.json` et `signing/debug.keystore`, ignorés par Git. Cette clé de test est celle dont les empreintes sont enregistrées dans Firebase. Elle n'est pas destinée à une publication Google Play.

Depuis une session PowerShell ouverte dans ce dossier :

```powershell
. .\scripts\Use-AndroidTools.ps1
eas.cmd login --browser
.\scripts\Build-WithExpo.ps1
```

Pour une build de développement, lancez `.\scripts\Build-WithExpo.ps1 -Profile development`. Une connexion au compte Expo et un projet EAS associé sont nécessaires. Aucun APK cloud n'est considéré comme produit tant que le service Expo ne confirme pas la réussite de la compilation.

### Outils installés sur ce PC Windows

Les outils locaux sont dans `C:\Users\Dominique\Documents\Codex\toolchains` : Node.js 22.23.5, npm 10.9.9, Temurin JDK 17 et SDK Android 36. Ils ne modifient pas le PATH global de Windows. Dans une nouvelle session PowerShell, depuis ce dossier :

```powershell
. .\scripts\Use-AndroidTools.ps1
adb devices -l
npm.cmd run android
```

Pour relancer uniquement Metro après installation de la build de développement :

```powershell
. .\scripts\Use-AndroidTools.ps1
adb reverse tcp:8081 tcp:8081
npm.cmd start -- --localhost
```

Pour ouvrir le QR code en Wi-Fi, le téléphone et le PC doivent être sur le même réseau. Depuis une nouvelle session PowerShell, démarrez Metro en mode LAN :

```powershell
npm.cmd start -- --lan
```

`npm.cmd start` ouvre le QR code pour **Expo Go** : la bibliothèque fonctionne, avec un bouton « Continuer en mode démo » (et la connexion e-mail si les variables `EXPO_PUBLIC_FIREBASE_*` de `.env.example` sont remplies). Google et GitHub nécessitent le build de développement : lancez alors `npm.cmd run start:dev` et ouvrez le QR code avec l'application Biblio Campus installée. Si le téléphone n'arrive toujours pas à joindre Metro, vérifiez que le pare-feu Windows autorise Node.js sur le réseau privé, ou essayez `npm.cmd start -- --tunnel`.

Pour une connexion USB uniquement, le téléphone doit apparaître avec l'état `device` dans ADB. Activez le débogage USB, autorisez ce PC sur le téléphone, puis utilisez le transfert de port et le mode localhost :

```powershell
adb reverse tcp:8081 tcp:8081
npm.cmd start -- --localhost
```

Le projet Firebase configuré est `bibliocampus-b0b14`, et le package Android est `com.bibliocampus.expose`. Le fichier `.env` contient l'identifiant public du client OAuth Web de ce même projet. Le secret OAuth GitHub reste uniquement dans la console Firebase.

Pour produire un APK de test autonome, avec JavaScript embarqué et sans serveur Metro :

```powershell
.\scripts\Build-Apk.ps1
```

Le fichier est généré dans `android\app\build\outputs\apk\release\app-release.apk`. Cette version de test utilise la même clé debug que la build de développement et les empreintes enregistrées dans Firebase. Elle inclut les architectures Android ARM 32 et 64 bits et nécessite Android 7 ou supérieur ; Google Sign-In nécessite aussi les services Google Play. Pour une build de développement, utilisez `npm.cmd run android` ou `.\scripts\Build-Apk.ps1 -Variant Debug`.

Les contrôles de la logique métier sur SQLite peuvent être rejoués avec `npm.cmd run test:sqlite` après chargement du script d'outils. Ils exécutent les sources de la base et du dépôt de données avec SQLite sous Node.js, indépendamment des tests de l'interface sur Android et des connexions Firebase.

- `App.js` observe la session Firebase et initialise SQLite.
- `src/LoginScreen.js` et `src/LibraryScreen.js` affichent les vues.
- `src/auth.js` gère les connexions et la déconnexion.
- `src/database.js` crée les cinq tables et leurs contraintes.
- `src/repository.js` valide les formulaires et exécute les requêtes SQLite paramétrées.
- `src/sections.js` définit les cinq rubriques et leurs champs.

## Scénario de soutenance

1. Connectez-vous avec Google.
2. Créez la catégorie « Informatique », l’auteur « Robert C. Martin » et le livre « Clean Code ».
3. Enregistrez une lectrice « Amina Kabeya » avec le matricule « GL042 ».
4. Créez un prêt et essayez de prêter le même exemplaire une deuxième fois. L’application affiche un message.
5. Modifiez le premier prêt pour renseigner la date de retour. Vérifiez le statut « Rendu », puis créez un nouveau prêt pour le même exemplaire.
6. Essayez de supprimer le livre pendant qu’un prêt le référence. SQLite protège la relation. Supprimez ensuite un prêt pour montrer la quatrième opération du CRUD.
