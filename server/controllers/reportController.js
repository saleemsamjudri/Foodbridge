import { query } from '../config/db.js';

export const createReport = async (req, res, next) => {
  try {
    const { target_type, target_id, reason, description } = req.body;

    if (!target_type || !target_id || !reason || !description) {
      return res.status(400).json({
        success: false,
        message: 'All report fields (target_type, target_id, reason, description) are required.'
      });
    }

    if (!['donation', 'user', 'pickup'].includes(target_type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report target type.'
      });
    }

    const result = await query(
      'INSERT INTO reports (reported_by, target_type, target_id, reason, description, status) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, target_type, Number(target_id), reason.trim(), description.trim(), 'pending']
    );

    // Notify admins
    const admins = await query("SELECT id FROM users WHERE role = 'admin'");
    if (admins && admins.length > 0) {
      for (const admin of admins) {
        await query(
          'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
          [
            admin.id,
            'New Safety / Compliance Report Filed',
            `A new report has been submitted regarding ${target_type} #${target_id} (${reason}). Please review.`
          ]
        );
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Safety report submitted successfully. Our team will review this promptly.',
      reportId: result.insertId
    });
  } catch (err) {
    next(err);
  }
};
