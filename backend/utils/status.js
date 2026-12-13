


import { pool } from "../config/db.js";


// Recomputes status for every activity that isn't Completed.
//   deadline already passed          -> Overdue
//   deadline within the next 7 days  -> Due Soon
//   anything further                 -> Pending
// Pass a userId to only refresh that user's rows.

export const refreshStatuses = async (userId = null) => {
    let sql = `
        UPDATE activities
        SET status = CASE
            WHEN DATE(deadline) < CURDATE() THEN 'Overdue'
            WHEN DATE(deadline) <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 'Due Soon'
            ELSE 'Pending'
        END
        WHERE status <> 'Completed'`;
    
    const params = [];
    if (userId !== null){
        sql += ' AND user_id = ?';
        params.push(userId);
    }

    await pool.execute(sql, params);
}