const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques (HTML, CSS, JS, images)
app.use(express.static(__dirname));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/apsf_culture')
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Parent Schema
const parentSchema = new mongoose.Schema({
    email: { 
        type: String, 
        required: true, 
        unique: true,
        lowercase: true,
        trim: true
    },
    password: { 
        type: String, 
        required: true 
    },
    firstName: { 
        type: String, 
        required: true 
    },
    lastName: { 
        type: String, 
        required: true 
    },
    phone: { 
        type: String, 
        required: true 
    },
    address: {
        street: String,
        city: String,
        postalCode: String
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    },
    role: {
        type: String,
        enum: ['parent', 'admin'],
        default: 'parent'
    }
});

// Student Registration Schema
const studentSchema = new mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Parent',
        required: true
    },

    // Informations de l'enfant
    child: {
        lastName: { type: String, required: true },
        firstName: { type: String, required: true },
        dateOfBirth: { type: Date, required: true },
        age: String,
        gender: { type: String, enum: ['Garçon', 'Fille'], required: true },
        address: String,
        postalCode: String,
        city: String,
        doctorName: String,
        observations: String,
        photo: String // Base64 encoded photo
    },

    // Responsable légal 1
    parent1: {
        parentType: { type: String, enum: ['Mère', 'Père', 'Autre'] },
        familyStatus: String,
        lastName: String,
        firstName: String,
        address: String,
        postalCode: String,
        city: String,
        mobile: String,
        workPhone: String,
        email: String,
        parentalAuthority: String
    },

    // Responsable légal 2
    parent2: {
        parentType: { type: String, enum: ['Mère', 'Père', 'Autre', ''] },
        familyStatus: String,
        lastName: String,
        firstName: String,
        address: String,
        postalCode: String,
        city: String,
        mobile: String,
        workPhone: String,
        email: String,
        parentalAuthority: String
    },

    // Autorisations
    authorizations: {
        canLeaveAlone: String,
        photoRights: String,
        insurance: String
    },

    // Contacts d'urgence (2 obligatoires)
    emergencyContacts: [{
        name: String,
        phone: String
    }],

    // Attestation sur l'honneur
    attestation: {
        lastName: String,
        firstName: String
    },

    // Tarification
    pricing: {
        memberType: { type: String, enum: ['Adhérent', 'Non Adhérent'] },
        monthlyFee: Number
    },

    // Paiement
    payment: {
        method: { type: String, enum: ['Espèces', 'Chèque', 'Virement bancaire'] }
    },

    // Signature
    signature: {
        place: String,
        date: Date,
        name: String
    },

    // Informations académiques
    class: {
        type: String,
        default: 'Non assigné'
    },
    level: String,

    // Statut de l'inscription
    status: {
        type: String,
        enum: ['En attente', 'Validé', 'Refusé'],
        default: 'En attente'
    },

    registrationDate: {
        type: Date,
        default: Date.now
    },

    // Statut du paiement
    paymentStatus: {
        registrationFee: { type: Boolean, default: false },
        firstMonth: { type: Boolean, default: false }
    }
});

const Parent = mongoose.model('Parent', parentSchema);
const Student = mongoose.model('Student', studentSchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware pour vérifier le token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Token manquant' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Token invalide' });
        }
        req.user = user;
        next();
    });
};

// Middleware pour vérifier le rôle admin
const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Accès refusé. Cette ressource est réservée aux administrateurs.' });
    }
    next();
};

// Routes

// Route racine
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>APSF Culture API</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    max-width: 800px;
                    margin: 50px auto;
                    padding: 20px;
                    background: #f8fafc;
                }
                h1 { color: #0066cc; }
                .status {
                    background: #d1fae5;
                    color: #065f46;
                    padding: 15px;
                    border-radius: 8px;
                    margin: 20px 0;
                }
                .endpoint {
                    background: white;
                    padding: 15px;
                    margin: 10px 0;
                    border-radius: 8px;
                    border-left: 4px solid #0066cc;
                }
                code {
                    background: #f1f5f9;
                    padding: 2px 6px;
                    border-radius: 4px;
                }
                a {
                    color: #0066cc;
                    text-decoration: none;
                    font-weight: 600;
                }
            </style>
        </head>
        <body>
            <h1>🚀 API APSF Culture</h1>
            <div class="status">
                ✅ Le serveur backend fonctionne correctement !
            </div>

            <h2>📍 Endpoints disponibles :</h2>

            <div class="endpoint">
                <strong>GET</strong> <code>/api/health</code> - Vérifier l'état du serveur
            </div>

            <div class="endpoint">
                <strong>POST</strong> <code>/api/auth/register</code> - Inscription parent
            </div>

            <div class="endpoint">
                <strong>POST</strong> <code>/api/auth/login</code> - Connexion parent
            </div>

            <div class="endpoint">
                <strong>GET</strong> <code>/api/auth/me</code> - Info parent connecté (authentifié)
            </div>

            <div class="endpoint">
                <strong>POST</strong> <code>/api/students/register</code> - Inscrire un enfant (authentifié)
            </div>

            <div class="endpoint">
                <strong>GET</strong> <code>/api/students/my-children</code> - Liste des enfants (authentifié)
            </div>

            <h2>👨‍💼 Endpoints Admin :</h2>

            <div class="endpoint">
                <strong>GET</strong> <code>/api/admin/students</code> - Tous les étudiants (admin)
            </div>

            <div class="endpoint">
                <strong>PUT</strong> <code>/api/admin/students/:id/status</code> - Valider/Refuser étudiant (admin)
            </div>

            <div class="endpoint">
                <strong>PUT</strong> <code>/api/admin/students/:id/class</code> - Assigner une classe (admin)
            </div>

            <h2>🌐 Application web :</h2>
            <p><a href="/apsf.html">→ Aller à la page d'accueil</a></p>
            <p><a href="/admin-login.html">→ Connexion administrateur</a></p>
        </body>
        </html>
    `);
});

// Info API
app.get('/api', (req, res) => {
    res.json({
        status: 'OK',
        message: 'API APSF Culture',
        version: '1.0.0',
        endpoints: {
            health: 'GET /api/health',
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                me: 'GET /api/auth/me'
            },
            students: {
                register: 'POST /api/students/register',
                myChildren: 'GET /api/students/my-children'
            },
            admin: {
                allStudents: 'GET /api/admin/students',
                updateStatus: 'PUT /api/admin/students/:id/status',
                assignClass: 'PUT /api/admin/students/:id/class'
            }
        }
    });
});

// 1. Inscription d'un parent
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, firstName, lastName, phone, address } = req.body;

        // Vérifier si l'email existe déjà
        const existingParent = await Parent.findOne({ email });
        if (existingParent) {
            return res.status(400).json({ message: 'Cet email est déjà utilisé' });
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Créer le parent
        const parent = new Parent({
            email,
            password: hashedPassword,
            firstName,
            lastName,
            phone,
            address
        });

        await parent.save();

        // Créer un token JWT
        const token = jwt.sign(
            { id: parent._id, email: parent.email, role: parent.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Compte créé avec succès',
            token,
            parent: {
                id: parent._id,
                email: parent.email,
                firstName: parent.firstName,
                lastName: parent.lastName,
                role: parent.role
            }
        });
    } catch (error) {
        console.error('Erreur lors de l\'inscription:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
});

// 2. Connexion d'un parent
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Trouver le parent
        const parent = await Parent.findOne({ email });
        if (!parent) {
            return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
        }

        // Vérifier le mot de passe
        const isPasswordValid = await bcrypt.compare(password, parent.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
        }

        // Créer un token JWT
        const token = jwt.sign(
            { id: parent._id, email: parent.email, role: parent.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Connexion réussie',
            token,
            parent: {
                id: parent._id,
                email: parent.email,
                firstName: parent.firstName,
                lastName: parent.lastName,
                role: parent.role
            }
        });
    } catch (error) {
        console.error('Erreur lors de la connexion:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
});

// 3. Inscrire un enfant (fiche d'inscription complète)
app.post('/api/students/register', authenticateToken, async (req, res) => {
    try {
        const studentData = {
            ...req.body,
            parentId: req.user.id
        };

        const student = new Student(studentData);
        await student.save();

        res.status(201).json({
            message: 'Inscription de l\'enfant enregistrée avec succès',
            student
        });
    } catch (error) {
        console.error('Erreur lors de l\'inscription de l\'enfant:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
});

// 4. Obtenir tous les enfants d'un parent
app.get('/api/students/my-children', authenticateToken, async (req, res) => {
    try {
        const students = await Student.find({ parentId: req.user.id });
        res.json({ students });
    } catch (error) {
        console.error('Erreur:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
});

// 5. Obtenir les informations du parent connecté
app.get('/api/auth/me', authenticateToken, async (req, res) => {
    try {
        const parent = await Parent.findById(req.user.id).select('-password');
        if (!parent) {
            return res.status(404).json({ message: 'Parent non trouvé' });
        }
        res.json({ parent });
    } catch (error) {
        console.error('Erreur:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
});

// ========== ADMIN ROUTES ==========

// 6. Obtenir tous les étudiants (Admin uniquement)
app.get('/api/admin/students', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const students = await Student.find()
            .populate('parentId', 'firstName lastName email phone')
            .sort({ registrationDate: -1 });

        res.json({
            success: true,
            count: students.length,
            students
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des étudiants:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
});

// 7. Mettre à jour le statut d'un étudiant (Admin uniquement)
app.put('/api/admin/students/:id/status', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        // Valider le statut
        if (!['En attente', 'Validé', 'Refusé'].includes(status)) {
            return res.status(400).json({ message: 'Statut invalide' });
        }

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!student) {
            return res.status(404).json({ message: 'Étudiant non trouvé' });
        }

        res.json({
            success: true,
            message: `Statut mis à jour: ${status}`,
            student
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du statut:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
});

// 8. Assigner un étudiant à une classe (Admin uniquement)
app.put('/api/admin/students/:id/class', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { class: className } = req.body;

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { class: className },
            { new: true }
        );

        if (!student) {
            return res.status(404).json({ message: 'Étudiant non trouvé' });
        }

        res.json({
            success: true,
            message: `Classe assignée: ${className}`,
            student
        });
    } catch (error) {
        console.error('Erreur lors de l\'assignation de classe:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
});

// Route de test
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Backend APSF Culture fonctionne correctement' });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur le port ${PORT}`);
});

module.exports = app;