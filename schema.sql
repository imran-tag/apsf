-- APSF Culture Database Schema for PostgreSQL

-- Drop tables if they exist (for clean migration)
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS parents CASCADE;

-- Parents table
CREATE TABLE parents (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    address_street VARCHAR(255),
    address_city VARCHAR(100),
    address_postal_code VARCHAR(20),
    role VARCHAR(20) DEFAULT 'parent' CHECK (role IN ('parent', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    parent_id INTEGER NOT NULL REFERENCES parents(id) ON DELETE CASCADE,

    -- Child information
    child_last_name VARCHAR(100) NOT NULL,
    child_first_name VARCHAR(100) NOT NULL,
    child_date_of_birth DATE NOT NULL,
    child_age VARCHAR(20),
    child_gender VARCHAR(20) NOT NULL CHECK (child_gender IN ('Garçon', 'Fille')),
    child_address VARCHAR(255),
    child_postal_code VARCHAR(20),
    child_city VARCHAR(100),
    child_doctor_name VARCHAR(100),
    child_observations TEXT,
    child_photo TEXT, -- Base64 encoded

    -- Parent 1 (Legal Guardian 1)
    parent1_type VARCHAR(20) CHECK (parent1_type IN ('Mère', 'Père', 'Autre')),
    parent1_family_status VARCHAR(50),
    parent1_last_name VARCHAR(100),
    parent1_first_name VARCHAR(100),
    parent1_address VARCHAR(255),
    parent1_postal_code VARCHAR(20),
    parent1_city VARCHAR(100),
    parent1_mobile VARCHAR(50),
    parent1_work_phone VARCHAR(50),
    parent1_email VARCHAR(255),
    parent1_parental_authority VARCHAR(10),

    -- Parent 2 (Legal Guardian 2)
    parent2_type VARCHAR(20) CHECK (parent2_type IN ('Mère', 'Père', 'Autre', '')),
    parent2_family_status VARCHAR(50),
    parent2_last_name VARCHAR(100),
    parent2_first_name VARCHAR(100),
    parent2_address VARCHAR(255),
    parent2_postal_code VARCHAR(20),
    parent2_city VARCHAR(100),
    parent2_mobile VARCHAR(50),
    parent2_work_phone VARCHAR(50),
    parent2_email VARCHAR(255),
    parent2_parental_authority VARCHAR(10),

    -- Authorizations
    auth_can_leave_alone VARCHAR(10),
    auth_photo_rights VARCHAR(10),
    auth_insurance VARCHAR(10),

    -- Emergency contacts (stored as JSON)
    emergency_contacts JSONB,

    -- Attestation
    attestation_last_name VARCHAR(100),
    attestation_first_name VARCHAR(100),

    -- Pricing
    pricing_member_type VARCHAR(50) CHECK (pricing_member_type IN ('Adhérent', 'Non Adhérent')),
    pricing_monthly_fee DECIMAL(10, 2),

    -- Payment
    payment_method VARCHAR(50) CHECK (payment_method IN ('Espèces', 'Chèque', 'Virement bancaire')),

    -- Signature
    signature_place VARCHAR(100),
    signature_date DATE,
    signature_name VARCHAR(200),

    -- Academic information
    class VARCHAR(50) DEFAULT 'Non assigné',
    level VARCHAR(50),

    -- Status
    status VARCHAR(20) DEFAULT 'En attente' CHECK (status IN ('En attente', 'Validé', 'Refusé')),

    -- Payment status
    payment_status_registration_fee BOOLEAN DEFAULT FALSE,
    payment_status_first_month BOOLEAN DEFAULT FALSE,

    -- Timestamps
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_students_parent_id ON students(parent_id);
CREATE INDEX idx_students_status ON students(status);
CREATE INDEX idx_students_class ON students(class);
CREATE INDEX idx_parents_email ON parents(email);
CREATE INDEX idx_parents_role ON parents(role);

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
