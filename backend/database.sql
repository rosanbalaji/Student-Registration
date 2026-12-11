-- Database schema for Task 2: Student Registration Form with CRUD
-- Import this file into phpMyAdmin (XAMPP) or run via MySQL CLI

CREATE DATABASE IF NOT EXISTS student_registration
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_registration;

CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  dob DATE NOT NULL,
  gender ENUM('Male', 'Female', 'Non-binary', 'Prefer not to say') NOT NULL,
  course VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_students_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample starter records (safe to re-run)
INSERT IGNORE INTO students (full_name, email, phone, dob, gender, course) VALUES
  ('Aarav Sharma', 'aarav.sharma@example.com', '9876543210', '2003-05-14', 'Male', 'B.Tech Computer Science'),
  ('Priya Nair', 'priya.nair@example.com', '9823456781', '2002-11-22', 'Female', 'MCA'),
  ('Rohan Kulkarni', 'rohan.kulkarni@example.com', '9765432109', '2004-02-08', 'Male', 'B.Sc Data Science');
