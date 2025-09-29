-- Complete Database Setup for Pakenham Hospital Management System
-- Run this entire script in phpMyAdmin SQL tab

-- Create database (if it doesn't exist)
CREATE DATABASE IF NOT EXISTS pms_system;
USE pms_system;

-- Drop existing tables if they exist (to avoid conflicts)
DROP TABLE IF EXISTS activity_logs;
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS doctors;
DROP TABLE IF EXISTS reports;

-- 1. Create patients table
CREATE TABLE patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id VARCHAR(50) UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender ENUM('male', 'female', 'other', 'prefer-not-to-say') NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postcode VARCHAR(10) NOT NULL,
    medicare VARCHAR(20),
    emergency_name1 VARCHAR(100) NOT NULL,
    emergency_relationship1 VARCHAR(100) NOT NULL,
    emergency_phone1 VARCHAR(20) NOT NULL,
    emergency_name2 VARCHAR(100),
    emergency_relationship2 VARCHAR(100),
    emergency_phone2 VARCHAR(20),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    security_question VARCHAR(255) NOT NULL,
    security_answer VARCHAR(255) NOT NULL,
    terms_consent TINYINT(1) NOT NULL DEFAULT 0,
    health_consent TINYINT(1) NOT NULL DEFAULT 0,
    medical_history TEXT,
    allergies TEXT,
    current_medications TEXT,
    status ENUM('active', 'inactive', 'pending') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Create doctors table
CREATE TABLE doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),
    specialization VARCHAR(100),
    department VARCHAR(100),
    license_number VARCHAR(100),
    years_of_experience INT,
    consultation_fee DECIMAL(10,2),
    availability_hours TEXT,
    status ENUM('active', 'inactive', 'on_leave') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Create appointments table
CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id VARCHAR(50) UNIQUE,
    patient_id INT,
    doctor_id INT,
    patient_name VARCHAR(200) NOT NULL,
    doctor_name VARCHAR(200) NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    reason TEXT,
    patient_phone VARCHAR(20),
    patient_email VARCHAR(150),
    symptoms TEXT,
    diagnosis TEXT,
    treatment TEXT,
    prescription TEXT,
    notes TEXT,
    status ENUM('scheduled', 'confirmed', 'completed', 'cancelled', 'no_show') DEFAULT 'scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);

-- 4. Create activity_logs table
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    activity_type ENUM('patient_registered', 'appointment_scheduled', 'appointment_completed', 'patient_updated', 'doctor_added', 'appointment_cancelled') NOT NULL,
    description TEXT NOT NULL,
    related_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Create reports table
CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    report_type ENUM('monthly', 'weekly', 'yearly', 'custom') NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    report_data JSON,
    generated_date DATE NOT NULL,
    generated_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample doctors data
INSERT INTO doctors (doctor_id, first_name, last_name, email, phone, specialization, department, consultation_fee, status) VALUES
('DOC-001', 'Sarah', 'Wilson', 'dr.wilson@pakenhamhospital.com', '(03) 1234-9001', 'General Practice', 'General Medicine', 150.00, 'active'),
('DOC-002', 'David', 'Brown', 'dr.brown@pakenhamhospital.com', '(03) 1234-9002', 'Cardiology', 'Cardiology', 250.00, 'active'),
('DOC-003', 'Emily', 'Davis', 'dr.davis@pakenhamhospital.com', '(03) 1234-9003', 'Pediatrics', 'Pediatrics', 180.00, 'active'),
('DOC-004', 'Michael', 'Johnson', 'dr.johnson@pakenhamhospital.com', '(03) 1234-9004', 'Orthopedics', 'Surgery', 280.00, 'active'),
('DOC-005', 'Lisa', 'Anderson', 'dr.anderson@pakenhamhospital.com', '(03) 1234-9005', 'Dermatology', 'Dermatology', 200.00, 'active'),
('DOC-006', 'Robert', 'Taylor', 'dr.taylor@pakenhamhospital.com', '(03) 1234-9006', 'Emergency Medicine', 'Emergency', 220.00, 'active'),
('DOC-007', 'Jennifer', 'Martinez', 'dr.martinez@pakenhamhospital.com', '(03) 1234-9007', 'Psychiatry', 'Mental Health', 300.00, 'active');

-- Insert sample activity logs
INSERT INTO activity_logs (activity_type, description, related_id) VALUES
('doctor_added', 'Doctor added to system: Dr. Sarah Wilson', 1),
('doctor_added', 'Doctor added to system: Dr. David Brown', 2),
('doctor_added', 'Doctor added to system: Dr. Emily Davis', 3);

-- Insert sample report
INSERT INTO reports (report_type, title, description, generated_date, generated_by) VALUES
('monthly', 'Monthly Hospital Statistics', 'System overview for current month', CURDATE(), 'System Administrator');

-- Verify table creation
SELECT 'Tables created successfully!' as Status;

-- Show all tables
SHOW TABLES;

-- Show table structures
DESCRIBE patients;
DESCRIBE doctors;
DESCRIBE appointments;
DESCRIBE activity_logs;
DESCRIBE reports;