-- ==========================================
-- MED ASSIST DATABASE SETUP SCRIPT
-- ==========================================
-- ⚠️ WARNING: This script WIPES the existing database 'medassist_db' and recreates it.
-- This ensures you don't get "Duplicate Entry" errors when running it multiple times.

DROP DATABASE IF EXISTS medassist_db;
CREATE DATABASE medassist_db;
USE medassist_db;

-- 1. Users Table (Patients and Doctors)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, 
    role ENUM('patient', 'doctor') NOT NULL,
    specialization VARCHAR(100), -- Null for patients
    avatar VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Patients Profile Table (Extra details for patients)
CREATE TABLE patient_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    age INT,
    blood_group VARCHAR(10),
    height VARCHAR(10),
    weight VARCHAR(10),
    allergies TEXT,
    chronic_conditions TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Medical Records / Timeline Events
CREATE TABLE medical_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    provider VARCHAR(255),
    notes TEXT,
    file_url VARCHAR(255),
    status ENUM('Completed', 'Pending', 'Scheduled') DEFAULT 'Completed',
    ai_summary TEXT,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Appointments
CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    date_time DATETIME NOT NULL,
    type VARCHAR(50), 
    status ENUM('Upcoming', 'Completed', 'Cancelled') DEFAULT 'Upcoming',
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Prescriptions
CREATE TABLE prescriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    medication_name VARCHAR(100) NOT NULL,
    dosage VARCHAR(50),
    frequency VARCHAR(50),
    start_date DATE,
    end_date DATE,
    status ENUM('Active', 'Completed') DEFAULT 'Active',
    FOREIGN KEY (patient_id) REFERENCES users(id),
    FOREIGN KEY (doctor_id) REFERENCES users(id)
);

-- ==========================================
-- SEED DATA 
-- ==========================================

-- 1. Insert Users
INSERT INTO users (id, name, email, password_hash, role, specialization, avatar, latitude, longitude) VALUES 
(1, 'Sarah Johnson', 'patient@medassist.com', '$2b$12$Vv0Y6SqIMfJ/E237F8990eWpf5yT4eE511Lyrt/7KAKKesHvHEzS2', 'patient', NULL, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2', 12.9716, 77.5946),
(2, 'Dr. Emily Smith', 'doctor@medassist.com', '$2b$12$GA5A7TAy73udSBFJVEr5xuLR3bRdIHOjpnRJj89Z.64eqgnT4xfPG', 'doctor', 'Cardiology', 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2', 12.9724, 77.5951),
(3, 'Dr. Michael Chen', 'chen@medassist.com', '$2b$12$GA5A7TAy73udSBFJVEr5xuLR3bRdIHOjpnRJj89Z.64eqgnT4xfPG', 'doctor', 'Internal Medicine', 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d', 12.9719, 77.5937);

-- 2. Insert Patient Profile
INSERT INTO patient_profiles (user_id, age, blood_group, height, weight, allergies, chronic_conditions) VALUES
(1, 45, 'O+', '5''8"', '145 lbs', 'Penicillin, Peanuts', 'Hypertension (Controlled)');

-- 3. Insert Medical Records
INSERT INTO medical_records (patient_id, type, title, date, provider, notes, status) VALUES
(1, 'Doctor Visit', 'Annual Physical Examination', '2026-01-05', 'Dr. Michael Chen', 'Comprehensive annual health checkup including vital signs assessment.', 'Completed'),
(1, 'Lab Report', 'Complete Blood Count (CBC)', '2025-12-28', 'HealthLab Diagnostics', 'Routine blood work to assess overall health status.', 'Completed'),
(1, 'Prescription', 'Vitamin D Supplementation', '2025-12-20', 'Dr. Michael Chen', 'Prescribed vitamin D supplement for mild deficiency.', 'Completed'),
(1, 'Procedure', 'Dental Cleaning', '2025-12-10', 'Dr. James Chen', 'Routine dental prophylaxis.', 'Completed'),
(1, 'Vaccination', 'Annual Flu Vaccination', '2025-11-15', 'Community Health Clinic', 'Seasonal influenza vaccine.', 'Completed'),
(1, 'Lab Report', 'Lipid Panel', '2025-11-01', 'HealthLab Diagnostics', 'Fasting lipid panel.', 'Completed');

-- 4. Insert Appointments
INSERT INTO appointments (patient_id, doctor_id, date_time, type, status) VALUES
(1, 2, '2026-01-12 10:00:00', 'Video Call', 'Upcoming'),
(1, 3, '2026-01-15 14:30:00', 'In-Person', 'Upcoming');

-- 5. Insert Prescriptions
INSERT INTO prescriptions (patient_id, doctor_id, medication_name, dosage, frequency, start_date, status) VALUES
(1, 2, 'Lisinopril', '10mg', 'Daily', '2025-10-01', 'Active'),
(1, 3, 'Vitamin D3', '1000 IU', 'Daily', '2025-12-20', 'Active');
