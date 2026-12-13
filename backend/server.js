


import express from "express";
import { initDB } from "./config/db.js";
import dotenv from "dotenv"
import cookieParser from "cookie-parser";
import authRoutes from './routes/auth.js';
import path from 'path';
import { fileURLToPath } from "url";
import { protectPage, redirectIfAuthed } from "./middleware/auth.js";
import subjectRoutes from './routes/subjects.js';
import activityRoutes from './routes/activities.js';

// gain access to environment vars
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// initialize the express app
const app = express();
app.use(cookieParser()); // to parse cookies
// for handling json data
app.use(express.json());
app.use(express.urlencoded({extended: true}));

// Login page: bounce logged-in users to /app
app.get(["/", "/login.html"], redirectIfAuthed, (req, res) => {
  res.set("Cache-Control", "no-store");
  res.sendFile(path.join(__dirname, "..", "frontend", "public", "login.html"));
});

app.use(express.static(path.join(__dirname, "..", "frontend", "public")));

const frontendDir = path.join(__dirname, "..", "frontend");
const privateDir = path.join(frontendDir, "private");

app.use("/assets", express.static(path.join(frontendDir, "assets")));

app.get("/app", protectPage, (req, res) => {
    res.set("Cache-Control", "no-store");
    res.sendFile(path.join(privateDir, "app.html"));
});

// Protected JS for the page (so logged-out users can't download app.js)
app.use("/private-assets", protectPage, express.static(privateDir));

app.use('/api/auth', authRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/activities', activityRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
    try{
        await initDB();
        console.log(`Server is running on http://localhost:${PORT}`);
    } catch (error) {
        console.error("Error starting the server:", error);
    }
})