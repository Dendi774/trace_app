


import express from 'express';
import { pool } from '../config/db.js';
import { protect } from '../middleware/auth.js';
import { refreshStatuses } from '../utils/status.js';

const router = express.Router();
router.use(protect);

// get all activities
router.get('/', async (req, res) => {
    await refreshStatuses(req.user.user_id);

    const [rows] = await pool.execute(
        `SELECT a.activity_id, a.subject_id, s.subject_name, a.task_name, a.deadline, a.status
         FROM activities a
         JOIN subjects s ON s.subject_id = a.subject_id
         WHERE a.user_id = ?
         ORDER BY a.deadline ASC`,
        [req.user.user_id]
    );
    res.json(rows);
});

// add activity
router.post('/', async (req, res) => {
    const userId = req.user.user_id;
    const { deadline } = req.body;
    const task_name = typeof req.body.task_name === 'string' ? req.body.task_name.trim() : '';
    const subject_id = Number(req.body.subject_id);

    if (!task_name || task_name.length > 150) {
        return res.status(400).json({ error: 'Task name is required (max 150 characters)' });
    }
    if (!Number.isInteger(subject_id)) {
        return res.status(400).json({ error: 'Please choose a subject' });
    }
    if (typeof deadline !== 'string' || Number.isNaN(Date.parse(deadline))) {
        return res.status(400).json({ error: 'Please provide a valid deadline' });
    }

    // the subject must belong to the current user
    const [subject] = await pool.execute(
        'SELECT subject_id FROM subjects WHERE subject_id = ? AND user_id = ?',
        [subject_id, userId]
    );
    if (subject.length === 0) return res.status(404).json({ error: 'Subject not found' });

    const [result] = await pool.execute(
        'INSERT INTO activities (user_id, subject_id, task_name, deadline) VALUES (?, ?, ?, ?)',
        [userId, subject_id, task_name, deadline]
    );

    await refreshStatuses(userId);   // sets Pending / Due Soon / Overdue correctly
    res.status(201).json({ message: 'Activity created', activity_id: result.insertId });
});

// mark completed or pending
router.patch('/:id/status', async (req, res) => {
    const userId = req.user.user_id;
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
    if (typeof req.body.completed !== 'boolean') {
        return res.status(400).json({ error: '"completed" must be true or false' });
    }

    const [result] = await pool.execute(
        'UPDATE activities SET status = ? WHERE activity_id = ? AND user_id = ?',
        [req.body.completed ? 'Completed' : 'Pending', id, userId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Activity not found' });

    // un-completing sets Pending
    // refreshStatuses() updates the status
    await refreshStatuses(userId);
    res.json({ message: 'Status updated' });
});

// delete activity
router.delete('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });

    const [result] = await pool.execute(
        'DELETE FROM activities WHERE activity_id = ? AND user_id = ?',
        [id, req.user.user_id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Activity not found' });

    res.json({ message: 'Activity deleted' });
});

export default router;