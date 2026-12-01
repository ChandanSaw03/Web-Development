// import express from "express";

// const app= express();

// app.get("/",(req,res)=>{
//     res.send("Welcome to Express backend!");
// });

// /*
// app.get("/students/:id", (req, res) => {

//     const studentId = req.params.id;

//     res.send(`Student ID is ${studentId}`);

// });
// */

// app.listen(4000,()=>{
//     console.log("Server running at port 4000");
// });


import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json({ limit: "10kb" }));

// Temporary database
let students = [
    { id: 1, name: "Chandan", branch: "CSE" },
    { id: 2, name: "Rahul", branch: "IT" },
    { id: 3, name: "Aman", branch: "CSE" }
];

let nextId = 4;

// Logger middleware
app.use((req, res, next) => {
    console.log(req.method, req.originalUrl);
    next();
});

// GET: All students
app.get("/api/students", (req, res) => {

    const { branch } = req.query;

    const result = branch
        ? students.filter(
            student =>
                student.branch.toLowerCase() ===
                String(branch).toLowerCase()
          )
        : students;

    res.status(200).json({
        success: true,
        count: result.length,
        data: result
    });

});

// GET: Student by ID
app.get("/api/students/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid student ID"
        });
    }

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            success: false,
            message: "Student not found"
        });
    }

    res.status(200).json({
        success: true,
        data: student
    });

});

// POST: Create student
app.post("/api/students", (req, res) => {

    const { name, branch } = req.body ?? {};

    if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof branch !== "string" ||
        !branch.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Name and branch are required"
        });
    }

    const newStudent = {
        id: nextId++,
        name: name.trim(),
        branch: branch.trim()
    };

    students.push(newStudent);

    res.status(201).json({
        success: true,
        message: "Student created",
        data: newStudent
    });

});

// PATCH: Update student
app.patch("/api/students/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid student ID"
        });
    }

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            success: false,
            message: "Student not found"
        });
    }

    const { name, branch } = req.body ?? {};

    const updates = {};

    if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Invalid name"
            });
        }
        updates.name = name.trim();
    }

    if (branch !== undefined) {
        if (typeof branch !== "string" || !branch.trim()) {
            return res.status(400).json({
                success: false,
                message: "Invalid branch"
            });
        }
        updates.branch = branch.trim();
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({
            success: false,
            message: "Provide name or branch to update"
        });
    }

    Object.assign(student, updates);

    res.status(200).json({
        success: true,
        message: "Student updated",
        data: student
    });

});

// DELETE: Remove student
app.delete("/api/students/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid student ID"
        });
    }

    const index = students.findIndex(s => s.id === id);

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: "Student not found"
        });
    }

    students.splice(index, 1);

    res.status(204).end();

});

// Handle unknown routes
app.use((req, res, next) => {
    const error = new Error("Route not found");
    error.status = 404;
    next(error);
});

// Central error handler
app.use((err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    const status = err.status || 500;

    res.status(status).json({
        success: false,
        message: status >= 500
            ? "Internal server error"
            : err.message
    });

});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});