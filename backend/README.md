# Backend — Leave Management

Résumé rapide et commandes pour démarrer le serveur backend localement.

## Prérequis
- Node.js
- npm
- MongoDB localement

## Installation
1. Ouvrir un terminal dans le dossier `backend`:

   ```bash
   cd backend
   npm install
   ```

2. Créer un fichier `.env`  et y placer les variables d'environnement nécessaires :

   ```env
   PORT=5000
   JWT_SECRET=une_chaine_secrete
   EMAIL_USER=mon.email@example.com
   EMAIL_PASS=mon_mot_de_passe_email
   ```

## Lancer le serveur
  ```bash
  npm start
  ```

## Jobs / tâches planifiées
Le dossier `cron/` contient des jobs `node-cron` utilisés par l'application (ex. calculs automatiques, import jours feriés). Ils s'exécutent automatiquement quand le serveur démarre.

## Emails
L'envoi d'e-mails utilise `nodemailer` et attend `EMAIL_USER` / `EMAIL_PASS` dans l'environnement.

## Points utiles
- API principale : `http://localhost:5000/api`
- Vérifier les logs dans la console pour les erreurs de connexion à Mongo ou d'authentification SMTP.