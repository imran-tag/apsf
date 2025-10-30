const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increased limit for base64 photos
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Servir les fichiers statiques (HTML, CSS, JS, images)
app.use(express.static(__dirname));

// PostgreSQL Connection Pool
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// Test database connection
pool.connect((err, client, release) => {
    if (err) {
        return console.error('❌ Error connecting to PostgreSQL:', err.stack);
    }
    console.log('✅ Connected to PostgreSQL (Neon)');
    release();
});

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
            <h1>🚀 API APSF Culture (PostgreSQL)</h1>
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
        message: 'API APSF Culture (PostgreSQL)',
        version: '2.0.0',
        database: 'PostgreSQL (Neon)',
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
    const client = await pool.connect();
    try {
        const { email, password, firstName, lastName, phone, address } = req.body;

        // Vérifier si l'email existe déjà
        const existingParent = await client.query(
            'SELECT id FROM parents WHERE email = $1',
            [email.toLowerCase()]
        );

        if (existingParent.rows.length > 0) {
            return res.status(400).json({ message: 'Cet email est déjà utilisé' });
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Créer le parent
        const result = await client.query(
            `INSERT INTO parents (email, password, first_name, last_name, phone, address_street, address_city, address_postal_code, role)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id, email, first_name, last_name, role`,
            [
                email.toLowerCase(),
                hashedPassword,
                firstName,
                lastName,
                phone,
                address?.street || null,
                address?.city || null,
                address?.postalCode || null,
                'parent'
            ]
        );

        const parent = result.rows[0];

        // Créer un token JWT
        const token = jwt.sign(
            { id: parent.id, email: parent.email, role: parent.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Compte créé avec succès',
            token,
            parent: {
                id: parent.id,
                email: parent.email,
                firstName: parent.first_name,
                lastName: parent.last_name,
                role: parent.role
            }
        });
    } catch (error) {
        console.error('Erreur lors de l\'inscription:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    } finally {
        client.release();
    }
});

// 2. Connexion d'un parent
app.post('/api/auth/login', async (req, res) => {
    const client = await pool.connect();
    try {
        const { email, password } = req.body;

        // Trouver le parent
        const result = await client.query(
            'SELECT * FROM parents WHERE email = $1',
            [email.toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
        }

        const parent = result.rows[0];

        // Vérifier le mot de passe
        const isPasswordValid = await bcrypt.compare(password, parent.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
        }

        // Créer un token JWT
        const token = jwt.sign(
            { id: parent.id, email: parent.email, role: parent.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Connexion réussie',
            token,
            parent: {
                id: parent.id,
                email: parent.email,
                firstName: parent.first_name,
                lastName: parent.last_name,
                role: parent.role
            }
        });
    } catch (error) {
        console.error('Erreur lors de la connexion:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    } finally {
        client.release();
    }
});

// 3. Inscrire un enfant (fiche d'inscription complète)
app.post('/api/students/register', authenticateToken, async (req, res) => {
    const client = await pool.connect();
    try {
        const data = req.body;
        const parentId = req.user.id;

        const result = await client.query(
            `INSERT INTO students (
                parent_id,
                child_last_name, child_first_name, child_date_of_birth, child_age, child_gender,
                child_address, child_postal_code, child_city, child_doctor_name, child_observations, child_photo,
                parent1_type, parent1_family_status, parent1_last_name, parent1_first_name, parent1_address,
                parent1_postal_code, parent1_city, parent1_mobile, parent1_work_phone, parent1_email, parent1_parental_authority,
                parent2_type, parent2_family_status, parent2_last_name, parent2_first_name, parent2_address,
                parent2_postal_code, parent2_city, parent2_mobile, parent2_work_phone, parent2_email, parent2_parental_authority,
                auth_can_leave_alone, auth_photo_rights, auth_insurance,
                emergency_contacts,
                attestation_last_name, attestation_first_name,
                pricing_member_type, pricing_monthly_fee,
                payment_method,
                signature_place, signature_date, signature_name,
                class, status
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
                $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23,
                $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34,
                $35, $36, $37, $38,
                $39, $40, $41, $42, $43, $44, $45, $46, $47, $48
            ) RETURNING id`,
            [
                parentId,
                data.child.lastName, data.child.firstName, data.child.dateOfBirth, data.child.age, data.child.gender,
                data.child.address, data.child.postalCode, data.child.city, data.child.doctorName, data.child.observations, data.child.photo,
                data.parent1?.parentType, data.parent1?.familyStatus, data.parent1?.lastName, data.parent1?.firstName, data.parent1?.address,
                data.parent1?.postalCode, data.parent1?.city, data.parent1?.mobile, data.parent1?.workPhone, data.parent1?.email, data.parent1?.parentalAuthority,
                data.parent2?.parentType || null, data.parent2?.familyStatus, data.parent2?.lastName, data.parent2?.firstName, data.parent2?.address,
                data.parent2?.postalCode, data.parent2?.city, data.parent2?.mobile, data.parent2?.workPhone, data.parent2?.email, data.parent2?.parentalAuthority,
                data.authorizations?.canLeaveAlone, data.authorizations?.photoRights, data.authorizations?.insurance,
                JSON.stringify(data.emergencyContacts || []),
                data.attestation?.lastName, data.attestation?.firstName,
                data.pricing?.memberType, data.pricing?.monthlyFee,
                data.payment?.method,
                data.signature?.place, data.signature?.date, data.signature?.name,
                'Non assigné', 'En attente'
            ]
        );

        res.status(201).json({
            message: 'Inscription de l\'enfant enregistrée avec succès',
            studentId: result.rows[0].id
        });
    } catch (error) {
        console.error('Erreur lors de l\'inscription de l\'enfant:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    } finally {
        client.release();
    }
});

// 4. Obtenir tous les enfants d'un parent
app.get('/api/students/my-children', authenticateToken, async (req, res) => {
    const client = await pool.connect();
    try {
        const result = await client.query(
            `SELECT
                id, parent_id,
                jsonb_build_object(
                    'lastName', child_last_name,
                    'firstName', child_first_name,
                    'dateOfBirth', child_date_of_birth,
                    'age', child_age,
                    'gender', child_gender,
                    'address', child_address,
                    'postalCode', child_postal_code,
                    'city', child_city,
                    'doctorName', child_doctor_name,
                    'observations', child_observations,
                    'photo', child_photo
                ) as child,
                jsonb_build_object(
                    'memberType', pricing_member_type,
                    'monthlyFee', pricing_monthly_fee
                ) as pricing,
                class, status, registration_date
             FROM students
             WHERE parent_id = $1
             ORDER BY registration_date DESC`,
            [req.user.id]
        );

        const students = result.rows.map(row => ({
            _id: row.id,
            child: row.child,
            pricing: row.pricing,
            class: row.class,
            status: row.status,
            registrationDate: row.registration_date
        }));

        res.json({ students });
    } catch (error) {
        console.error('Erreur:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    } finally {
        client.release();
    }
});

// 5. Obtenir les informations du parent connecté
app.get('/api/auth/me', authenticateToken, async (req, res) => {
    const client = await pool.connect();
    try {
        const result = await client.query(
            'SELECT id, email, first_name, last_name, phone, address_street, address_city, address_postal_code, role, created_at FROM parents WHERE id = $1',
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Parent non trouvé' });
        }

        const parent = result.rows[0];
        res.json({
            parent: {
                id: parent.id,
                email: parent.email,
                firstName: parent.first_name,
                lastName: parent.last_name,
                phone: parent.phone,
                address: {
                    street: parent.address_street,
                    city: parent.address_city,
                    postalCode: parent.address_postal_code
                },
                role: parent.role,
                createdAt: parent.created_at
            }
        });
    } catch (error) {
        console.error('Erreur:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    } finally {
        client.release();
    }
});

// ========== ADMIN ROUTES ==========

// 6. Obtenir tous les étudiants (Admin uniquement)
app.get('/api/admin/students', authenticateToken, requireAdmin, async (req, res) => {
    const client = await pool.connect();
    try {
        const result = await client.query(
            `SELECT
                s.*,
                jsonb_build_object(
                    'id', p.id,
                    'firstName', p.first_name,
                    'lastName', p.last_name,
                    'email', p.email,
                    'phone', p.phone
                ) as parent_info,
                jsonb_build_object(
                    'lastName', s.child_last_name,
                    'firstName', s.child_first_name,
                    'dateOfBirth', s.child_date_of_birth,
                    'age', s.child_age,
                    'gender', s.child_gender,
                    'address', s.child_address,
                    'postalCode', s.child_postal_code,
                    'city', s.child_city,
                    'doctorName', s.child_doctor_name,
                    'observations', s.child_observations,
                    'photo', s.child_photo
                ) as child,
                jsonb_build_object(
                    'parentType', s.parent1_type,
                    'familyStatus', s.parent1_family_status,
                    'lastName', s.parent1_last_name,
                    'firstName', s.parent1_first_name,
                    'address', s.parent1_address,
                    'postalCode', s.parent1_postal_code,
                    'city', s.parent1_city,
                    'mobile', s.parent1_mobile,
                    'workPhone', s.parent1_work_phone,
                    'email', s.parent1_email,
                    'parentalAuthority', s.parent1_parental_authority
                ) as parent1,
                jsonb_build_object(
                    'parentType', s.parent2_type,
                    'familyStatus', s.parent2_family_status,
                    'lastName', s.parent2_last_name,
                    'firstName', s.parent2_first_name,
                    'address', s.parent2_address,
                    'postalCode', s.parent2_postal_code,
                    'city', s.parent2_city,
                    'mobile', s.parent2_mobile,
                    'workPhone', s.parent2_work_phone,
                    'email', s.parent2_email,
                    'parentalAuthority', s.parent2_parental_authority
                ) as parent2,
                jsonb_build_object(
                    'canLeaveAlone', s.auth_can_leave_alone,
                    'photoRights', s.auth_photo_rights,
                    'insurance', s.auth_insurance
                ) as authorizations,
                jsonb_build_object(
                    'memberType', s.pricing_member_type,
                    'monthlyFee', s.pricing_monthly_fee
                ) as pricing,
                jsonb_build_object(
                    'method', s.payment_method
                ) as payment
             FROM students s
             JOIN parents p ON s.parent_id = p.id
             ORDER BY s.registration_date DESC`
        );

        const students = result.rows.map(row => ({
            _id: row.id,
            parentId: row.parent_id,
            child: row.child,
            parent1: row.parent1,
            parent2: row.parent2,
            authorizations: row.authorizations,
            emergencyContacts: row.emergency_contacts,
            attestation: {
                lastName: row.attestation_last_name,
                firstName: row.attestation_first_name
            },
            pricing: row.pricing,
            payment: row.payment,
            signature: {
                place: row.signature_place,
                date: row.signature_date,
                name: row.signature_name
            },
            class: row.class,
            level: row.level,
            status: row.status,
            registrationDate: row.registration_date,
            parentInfo: row.parent_info
        }));

        res.json({
            success: true,
            count: students.length,
            students
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des étudiants:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    } finally {
        client.release();
    }
});

// 7. Mettre à jour le statut d'un étudiant (Admin uniquement)
app.put('/api/admin/students/:id/status', authenticateToken, requireAdmin, async (req, res) => {
    const client = await pool.connect();
    try {
        const { status } = req.body;
        const studentId = req.params.id;

        // Valider le statut
        if (!['En attente', 'Validé', 'Refusé'].includes(status)) {
            return res.status(400).json({ message: 'Statut invalide' });
        }

        const result = await client.query(
            'UPDATE students SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id',
            [status, studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Étudiant non trouvé' });
        }

        res.json({
            success: true,
            message: `Statut mis à jour: ${status}`
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du statut:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    } finally {
        client.release();
    }
});

// 8. Assigner un étudiant à une classe (Admin uniquement)
app.put('/api/admin/students/:id/class', authenticateToken, requireAdmin, async (req, res) => {
    const client = await pool.connect();
    try {
        const { class: className } = req.body;
        const studentId = req.params.id;

        const result = await client.query(
            'UPDATE students SET class = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id',
            [className, studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Étudiant non trouvé' });
        }

        res.json({
            success: true,
            message: `Classe assignée: ${className}`
        });
    } catch (error) {
        console.error('Erreur lors de l\'assignation de classe:', error);
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    } finally {
        client.release();
    }
});

// Route de test
app.get('/api/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({
            status: 'OK',
            message: 'Backend APSF Culture fonctionne correctement',
            database: 'PostgreSQL (Neon)',
            timestamp: result.rows[0].now
        });
    } catch (error) {
        res.status(500).json({
            status: 'ERROR',
            message: 'Erreur de connexion à la base de données',
            error: error.message
        });
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur le port ${PORT}`);
    console.log(`📊 Base de données: PostgreSQL (Neon)`);
});

module.exports = app;
