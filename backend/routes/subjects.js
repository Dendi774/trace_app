


import express from 'express';
import { pool } from '../config/db.js';
import {protect} from '../middleware/auth.js'

const router = express.Router();
router.use(protect) // every route requires login

// get all the subjects of the logged in user
router.get('/', async (req, res) => {
    const [rows] = await pool.execute(
        'SELECT subject_id, subject_name FROM subjects WHERE user_id = ? ORDER BY subject_name',
        [req.user.user_id]
    );
    res.json(rows);
})

// add subject
router.post('/', async (req, res) => {
    const subject_name = typeof req.body.subject_name === 'string' ? req.body.subject_name.trim() : '';
    
    if (!subject_name || subject_name.length > 100) return res.status(400).json({error: 'Subject name is requred (max 100 chars)'});
    
    const [existing] = await pool.execute(
        'SELECT subject_id FROM subjects WHERE user_id = ? AND subject_name = ?',
        [req.user.user_id, subject_name]
    );

    if (existing.length > 0) {
        return res.status(409).json({error: 'Subject already exists'});
    }

    const [result] = await pool.execute(
        'INSERT INTO subjects (user_id, subject_name) VALUES (?, ?)',
        [req.user.user_id, subject_name]
    );
    
    res.status(201).json({subject_id: result.insertId, subject_name})
})

// delete subject
router.delete('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({error: "invalid id"});

    const [result] = await pool.execute(
        'DELETE FROM subjects WHERE subject_id = ? AND user_id = ?',
        [id, req.user.user_id]
    );

    if (result.affectedRows === 0) return res.status(404).json({error: "subject not found"});
    res.json({message: "subject deleted successfully"});
})


export default router;