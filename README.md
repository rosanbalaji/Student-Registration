# Task 2 — Student Registration Form with CRUD

Full-stack responsive Student Registration CRUD web application using **React + Tailwind CSS** (frontend), **PHP** (REST API backend), and **MySQL** via **XAMPP**.

## Folder Structure

```text
task 2/
├── backend/
│   ├── config.php        # PDO MySQL connection + CORS headers
│   ├── students.php      # GET, POST, PUT, DELETE CRUD REST API
│   └── database.sql      # Database & students table schema + sample rows
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/studentsApi.js
        ├── components/
        │   ├── StudentForm.jsx
        │   ├── StudentTable.jsx
        │   └── DeleteModal.jsx
        ├── App.jsx
        ├── main.jsx
        └── index.css
```

## Setup & Run Instructions (XAMPP + React)

1. **Start XAMPP**:
   - Open XAMPP Control Panel and start **Apache** and **MySQL**.
2. **Import the MySQL Database**:
   - Open `http://localhost/phpmyadmin`.
   - Click **Import** and choose `backend/database.sql` (creates the `student_registration` database and `students` table).
3. **Deploy the PHP Backend**:
   - Copy the contents of `backend/` into `C:\xampp\htdocs\student-crud\`.
   - Verify the API works at `http://localhost/student-crud/students.php`.
4. **Run the React Frontend**:
   ```powershell
   cd "D:\Antigravity\task 2\frontend"
   npm install
   npm run dev
   ```
   - Open `http://localhost:5173`.
