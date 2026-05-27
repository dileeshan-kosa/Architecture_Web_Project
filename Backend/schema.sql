-- KREO Atelier Database Initialization DDL
-- This script creates the required database tables with auto-generating UUIDs.

-- Enable pgcrypto extension for gen_random_uuid() compatibility (PostgreSQL 9.4+)
-- Note: PostgreSQL 13+ includes gen_random_uuid() natively.
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop existing tables to ensure a clean slate if needed
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS clients;

-- 1. Create Clients Table
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Projects Table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL,
    budget VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- OPTIONAL MOCK DATA (Uncomment if you want to pre-seed the database)
/*
INSERT INTO clients (name, email, phone, notes) VALUES
('Alexander van der Rohe', 'alexander.vdr@berlin-design.com', '+49 30 9838 2831', 'Inquiring for a modern brutalist countryside retreat. Budget flexible, prioritizes raw materials.'),
('Hana Kurosawa', 'hana@kurosawastudio.jp', '+81 3 5555 0142', 'Wants a minimalist waterfront wooden teahouse in Shizuoka. High focus on Zen rock landscaping.');

INSERT INTO projects (name, title, status, budget, start_date, end_date) VALUES
('SOMA Cliffside Villa', 'Luxury Residential Commission', 'In Development', '$3,800,000', '2025-03-01', '2026-11-30'),
('Kyoto Sanctuary Tea House', 'Minimalist Cultural Landmark', 'Under Construction', '$950,000', '2025-06-15', '2026-08-20');
*/
