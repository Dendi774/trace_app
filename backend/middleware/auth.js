import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';

// For API routes: responds with JSON
export const protect = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) return res.status(401).json({ error: "Not authorized, no token" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const [result] = await pool.execute(
            'SELECT user_id, username FROM users WHERE user_id = ?',
            [decoded.id]
        );

        if (result.length === 0) return res.status(401).json({ error: "User not found" });

        req.user = result[0];
        next();
    } catch (error) {
        res.status(401).json({ error: "Not authorized, token failed" });
    }
};

// For pages: redirects to the login screen instead of returning JSON
export const protectPage = (req, res, next) => {
    try {
        jwt.verify(req.cookies.token, process.env.JWT_SECRET);
        next();
    } catch {
        res.redirect("/login.html");
    }
};

// For the login page: if already logged in, skip it and go to the app
export const redirectIfAuthed = (req, res, next) => {
    try {
        jwt.verify(req.cookies.token, process.env.JWT_SECRET);
        res.redirect("/app");
    } catch {
        next();
    }
};
