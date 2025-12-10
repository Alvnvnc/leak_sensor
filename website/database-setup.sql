-- SQL Script untuk setup database leak_sensor_db (PostgreSQL)
-- Jalankan script ini jika tidak menggunakan Prisma db:push

-- Buat database (jika belum ada)
-- Note: Di PostgreSQL, database harus dibuat terpisah dengan user yang memiliki privilege
-- CREATE DATABASE leak_sensor_db;

-- Connect ke database
\c leak_sensor_db;

-- Buat tabel sensor_data
CREATE TABLE IF NOT EXISTS sensor_data (
    id SERIAL PRIMARY KEY,
    current DECIMAL(10, 6) NOT NULL,
    status VARCHAR(20) NOT NULL,
    timestamp BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Buat index untuk performa
CREATE INDEX IF NOT EXISTS idx_status ON sensor_data(status);
CREATE INDEX IF NOT EXISTS idx_timestamp ON sensor_data(timestamp);
CREATE INDEX IF NOT EXISTS idx_created_at ON sensor_data(created_at);

-- Contoh query untuk melihat data terbaru
-- SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 100;

-- Contoh query untuk melihat statistik per status
-- SELECT status, COUNT(*) as count, AVG(current) as avg_current 
-- FROM sensor_data 
-- GROUP BY status;
