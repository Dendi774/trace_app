


import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Strict',
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
}

const generateToken = (id) => {
    return jwt.sign({id}, process.env.JWT_SECRET, {expiresIn: '30d'});
}


// register
router.post('/register', async (req, res) => {
    const {username, password} = req.body;

    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password){
        return res.status(400).json({error: 'Please provide all fields'});
    }

    if (username.length > 50 || password.length < 6) {
        return res.status(400).json({ error: 'Username max 50 chars, password min 8 chars' });
        }

    const [existing] = await pool.execute('SELECT * FROM users WHERE username = ?', [username])

    if (existing.length > 0){
        return res.status(400).json({error: 'User already exists'});
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const [result] = await pool.execute('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);

    const token = generateToken(result.insertId);
    res.cookie('token', token, cookieOptions);
    res.status(201).json({user: {user_id: result.insertId, username}});
})


// login
router.post('/login', async (req, res) => {
    const {username, password} = req.body;
    
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
        return res.status(400).json({error: "Please provide all fields"});
    }
    
    const [result] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
    
    if (result.length === 0) return res.status(401).json({error: "Invalid username or password"});

    const userData = result[0];
    const isMatch = await bcrypt.compare(password, userData.password);

    if (!isMatch) {
        return res.status(401).json({error: "Invalid username or password"});
    }

    const token = generateToken(userData.user_id);
    res.cookie('token', token, cookieOptions);

    res.status(200).json({user: {user_id: userData.user_id, username: userData.username}});
})


// me
router.get('/me', protect, async (req, res) => {
    res.json(req.user);
    // return info of the logged in user from the protect middleware
})

router.post('/logout', (req, res) => {
    res.cookie('token', '', {...cookieOptions, maxAge: 1});
    res.json({message: 'Logged Out Successfully'});
})


export default router;