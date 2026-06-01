// 1. IMPORT LIBRARIES
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();

// 2. MIDDLEWARE
// express.json() replaces the need for body-parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// This tells the server that all HTML/CSS/JS are inside the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// 3. DATABASE CONNECTION
const db = new sqlite3.Database('./library.db', (err) => {
    if (err) console.error("Database opening error: ", err.message);
});

// 4. DATABASE INITIALIZATION (Tables & Admin Seed)
db.serialize(() => {
    // Users Table
    db.run(`CREATE TABLE IF NOT EXISTS Users (
        Username TEXT PRIMARY KEY, 
        Email TEXT UNIQUE, 
        Password TEXT, 
        Role TEXT
    )`);

    // Books Table
    db.run(`CREATE TABLE IF NOT EXISTS Books (
        BookID INTEGER PRIMARY KEY AUTOINCREMENT, 
        Title TEXT, 
        Author TEXT, 
        ISBN TEXT UNIQUE, 
        Publication TEXT, 
        PurchasedDate DATE, 
        Price REAL, 
        Quantity INTEGER, 
        Availability TEXT DEFAULT 'Yes'
    )`);

    // Students Table
    db.run(`CREATE TABLE IF NOT EXISTS Students (
        EnrollmentNo TEXT PRIMARY KEY, 
        Name TEXT, 
        Semester TEXT, 
        Department TEXT, 
        ContactNo TEXT, 
        Email TEXT UNIQUE
    )`);

    // Transactions Table
    db.run(`CREATE TABLE IF NOT EXISTS Transactions (
        TransactionID INTEGER PRIMARY KEY AUTOINCREMENT, 
        BookID INTEGER, 
        EnrollmentNo TEXT, 
        IssueDate DATE, 
        DueDate DATE, 
        ReturnDate DATE, 
        FineAmount REAL DEFAULT 0, 
        FOREIGN KEY (BookID) REFERENCES Books(BookID), 
        FOREIGN KEY (EnrollmentNo) REFERENCES Students(EnrollmentNo)
    )`);

    // Create a default Admin user so you can log in for the first time
    db.get("SELECT count(*) as count FROM Users", (err, row) => {
        if (row && row.count === 0) {
            db.run(`INSERT INTO Users (Username, Email, Password, Role) VALUES (?, ?, ?, ?)`, 
            ['admin', 'admin@dls.et', '1234', 'Librarian']);
            console.log("👤 Default Admin account created: admin / 1234");
        }
    });

    console.log("✅ Digital Library Database initialized.");
});

// 5. API ROUTES

// --- Login ---
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const sql = `SELECT * FROM Users WHERE Username = ? AND Password = ?`;
    db.get(sql, [username, password], (err, row) => {
        if (err) return res.status(500).json({ success: false, message: err.message });
        if (row) {
            res.json({ success: true, user: { username: row.Username, role: row.Role } });
        } else {
            res.json({ success: false, message: "Invalid credentials" });
        }
    });
});

// --- Dashboard Stats ---
app.get('/api/stats', (req, res) => {
    const stats = {};
    db.get("SELECT COUNT(*) as count FROM Books", (err, row) => {
        stats.bookCount = row ? row.count : 0;
        db.get("SELECT COUNT(*) as count FROM Students", (err, row) => {
            stats.studentCount = row ? row.count : 0;
            db.get("SELECT COUNT(*) as count FROM Transactions WHERE ReturnDate IS NULL", (err, row) => {
                stats.issuedCount = row ? row.count : 0;
                res.json(stats);
            });
        });
    });
});

// --- Add Book ---
app.post('/api/add-book', (req, res) => {
    const { title, author, isbn, publication, purchaseDate, price, quantity, availability } = req.body;
    const sql = `INSERT INTO Books (Title, Author, ISBN, Publication, PurchasedDate, Price, Quantity, Availability) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, [title, author, isbn, publication, purchaseDate, price, quantity, availability], function(err) {
        if (err) return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, bookId: this.lastID });
    });
});

// --- Add Student ---
app.post('/api/add-student', (req, res) => {
    const { enrollmentNo, name, semester, department, contactNo, email } = req.body;
    const sql = `INSERT INTO Students (EnrollmentNo, Name, Semester, Department, ContactNo, Email) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(sql, [enrollmentNo, name, semester, department, contactNo, email], function(err) {
        if (err) return res.json({ success: false, message: err.message });
        res.json({ success: true });
    });
});

// --- Issue Book ---
app.post('/api/issue-book', (req, res) => {
    const { enrollmentNo, bookId, issueDate, dueDate } = req.body;
    db.get("SELECT Quantity FROM Books WHERE BookID = ?", [bookId], (err, book) => {
        if (err || !book || book.Quantity <= 0) return res.json({ success: false, message: "Book out of stock" });
        
        const sql = `INSERT INTO Transactions (BookID, EnrollmentNo, IssueDate, DueDate) VALUES (?, ?, ?, ?)`;
        db.run(sql, [bookId, enrollmentNo, issueDate, dueDate], function(err) {
            if (err) return res.json({ success: false, message: err.message });
            db.run("UPDATE Books SET Quantity = Quantity - 1 WHERE BookID = ?", [bookId]);
            res.json({ success: true });
        });
    });
});

// --- View Active Borrows for Return ---
app.get('/api/active-borrows/:enrollmentNo', (req, res) => {
    const sql = `SELECT * FROM Transactions WHERE EnrollmentNo = ? AND ReturnDate IS NULL`;
    db.all(sql, [req.params.enrollmentNo], (err, rows) => {
        res.json(rows || []);
    });
});

// --- Process Return ---
app.post('/api/return-book', (req, res) => {
    const { transactionId, bookId, returnDate, fineAmount } = req.body;
    const sql = `UPDATE Transactions SET ReturnDate = ?, FineAmount = ? WHERE TransactionID = ?`;
    db.run(sql, [returnDate, fineAmount, transactionId], (err) => {
        if (err) return res.json({ success: false });
        db.run("UPDATE Books SET Quantity = Quantity + 1 WHERE BookID = ?", [bookId]);
        res.json({ success: true });
    });
});

// --- View All Students ---
app.get('/api/students', (req, res) => {
    db.all(`SELECT * FROM Students ORDER BY Name ASC`, [], (err, rows) => {
        res.json(rows || []);
    });
});

// 6. START THE SERVER
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📂 Site is at http://localhost:${PORT}/index.html`);
});