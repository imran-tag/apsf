# APSF Culture - Guide d'Installation et d'Utilisation

## 📋 Vue d'ensemble

Ce projet comprend un système complet d'inscription pour APSF Culture avec :
- **Création de comptes parents** avec authentification sécurisée
- **Formulaire d'inscription enfant complet** avec toutes les informations nécessaires
- **Tableau de bord parent** pour gérer les inscriptions
- **Backend API** avec MongoDB pour la gestion des données

## 🚀 Installation

### Prérequis

1. **Node.js** (version 14 ou supérieure)
   - Télécharger sur https://nodejs.org/

2. **MongoDB** (local ou MongoDB Atlas)
   - Local : https://www.mongodb.com/try/download/community
   - Cloud (Atlas) : https://www.mongodb.com/cloud/atlas

### Étapes d'installation

1. **Installer les dépendances**
   ```bash
   cd C:\Users\XPS\Downloads\apsf
   npm install
   ```

2. **Configurer MongoDB**

   **Option A - MongoDB Local :**
   - Installer et démarrer MongoDB sur votre machine
   - Le fichier `.env` est déjà configuré pour MongoDB local

   **Option B - MongoDB Atlas (Cloud) :**
   - Créer un compte gratuit sur https://www.mongodb.com/cloud/atlas
   - Créer un cluster gratuit
   - Obtenir votre URI de connexion
   - Modifier le fichier `.env` :
     ```
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/apsf_culture
     ```

3. **Démarrer le serveur backend**
   ```bash
   npm run dev
   ```

   Le serveur démarre sur http://localhost:8080

4. **Ouvrir l'application**
   - Ouvrir `apsf.html` dans votre navigateur
   - Ou utiliser un serveur local comme Live Server (extension VS Code)

## 📂 Structure du projet

```
apsf/
├── apsf.html                 # Page d'accueil/landing page
├── signup.html              # Page d'inscription parent
├── login.html               # Page de connexion
├── dashboard.html           # Tableau de bord parent
├── register-child.html      # Formulaire d'inscription enfant
├── server.js                # Serveur backend API
├── package.json             # Dépendances Node.js
├── .env                     # Variables d'environnement
└── logo.png / apsf logo.png # Logos
```

## 🔄 Flux d'utilisation

### Pour les parents :

1. **S'inscrire**
   - Aller sur `apsf.html`
   - Cliquer sur "Se connecter" ou "Nous Rejoindre"
   - Remplir le formulaire d'inscription parent

2. **Se connecter**
   - Utiliser l'email et le mot de passe
   - Être redirigé vers le tableau de bord

3. **Inscrire un enfant**
   - Depuis le tableau de bord, cliquer sur "Ajouter un enfant"
   - Remplir le formulaire complet :
     * Informations personnelles de l'enfant
     * Adresse
     * Informations médicales
     * Assurance
     * Autorisations
     * Contact d'urgence
     * Tarification (calculée automatiquement)
     * Niveau académique

4. **Voir les inscriptions**
   - Le tableau de bord affiche tous les enfants inscrits
   - Statut de l'inscription (En attente, Validé, Refusé)

## 🎯 Fonctionnalités implémentées

### ✅ Comptes parents
- Inscription avec validation d'email
- Mot de passe hashé avec bcrypt
- Authentification JWT
- Session persistante

### ✅ Formulaire d'inscription complet
- Informations personnelles de l'enfant
- Adresse
- Informations médicales et allergies
- Assurance responsabilité civile
- Autorisations (photos, sortie seul)
- Contact d'urgence
- Choix du type d'adhésion (Adhérent/Non Adhérent)
- Calcul automatique du tarif selon le nombre d'enfants
- Niveau académique en arabe

### ✅ Tableau de bord
- Vue d'ensemble des enfants inscrits
- Statut des inscriptions
- Possibilité d'ajouter plusieurs enfants
- Déconnexion sécurisée

### ✅ Backend sécurisé
- API RESTful avec Express.js
- Base de données MongoDB
- Authentification JWT
- Validation des données
- Gestion des erreurs

## 🔐 Sécurité

- Mots de passe hashés avec bcrypt
- Tokens JWT pour l'authentification
- Validation des données côté serveur
- Protection CORS
- Variables d'environnement pour les secrets

## 🛠️ Commandes disponibles

```bash
# Démarrer le serveur en mode développement (avec auto-reload)
npm run dev

# Démarrer le serveur en mode production
npm start
```

## 🌐 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription parent
- `POST /api/auth/login` - Connexion parent
- `GET /api/auth/me` - Informations du parent connecté

### Étudiants
- `POST /api/students/register` - Inscrire un enfant
- `GET /api/students/my-children` - Liste des enfants du parent

### Test
- `GET /api/health` - Vérifier l'état du serveur

## 💰 Grille tarifaire

### Adhérents
- 1 enfant : 18€/mois
- 2 enfants : 36€/mois
- 3 enfants : 49€/mois
- 4 enfants ou plus : 59€/mois

### Non Adhérents
- 1 enfant : 25€/mois
- 2 enfants : 50€/mois
- 3 enfants : 70€/mois
- 4 enfants ou plus : 85€/mois

**Frais d'inscription : 25€** (pour tous)

## 🔧 Dépannage

### Le serveur ne démarre pas
- Vérifier que MongoDB est en cours d'exécution
- Vérifier les variables dans le fichier `.env`
- Vérifier que le port 8080 n'est pas déjà utilisé

### Erreur de connexion à MongoDB
- Vérifier que MongoDB est démarré
- Vérifier l'URI dans `.env`
- Pour MongoDB Atlas, vérifier que votre IP est autorisée

### Les pages ne se connectent pas au backend
- Vérifier que le serveur est démarré
- Vérifier que l'URL API dans les fichiers HTML est correcte (`http://localhost:8080/api`)
- Ouvrir la console du navigateur pour voir les erreurs

## 📱 Responsive Design

Toutes les pages sont optimisées pour :
- 💻 Desktop
- 📱 Mobile
- 📲 Tablette

## 🌙 Thème sombre

La page d'accueil inclut un mode sombre/clair avec persistance de préférence.

## 🎨 Personnalisation

### Modifier les couleurs
Les couleurs principales sont définies dans les fichiers CSS de chaque page :
- Bleu principal : `#0066cc`
- Bleu foncé : `#0a2540`
- Bleu clair : `#0099ff`

### Modifier les tarifs
Les tarifs sont définis dans :
1. `apsf.html` - Affichage sur la page d'accueil
2. `register-child.html` - Objet `pricing` dans le JavaScript

## 📞 Support

Pour toute question ou problème :
- Email : apsf-culture@hotmail.com
- Téléphone : 06 70 65 92 35
- Adresse : 13 bis Rue de la forêt, 57730 Folschviller

## 📝 Prochaines étapes recommandées

1. **Admin Dashboard** - Créer un tableau de bord pour les administrateurs
2. **Notifications** - Envoyer des emails de confirmation
3. **Paiement en ligne** - Intégrer Stripe ou PayPal
4. **Documents** - Upload de documents (certificats médicaux, etc.)
5. **Planning** - Gestion des classes et horaires
6. **Présences** - Système de suivi des présences

---

**Développé pour APSF Culture - 2025**
