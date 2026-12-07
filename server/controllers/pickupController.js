import { query } from '../config/db.js';

export const getPickupById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pickups = await query('SELECT * FROM pickups WHERE id = ?', [id]);

    if (!pickups || pickups.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pickup record not found.'
      });
    }

    const pickup = pickups[0];

    // Authorization check
    if (req.user.role !== 'admin' && req.user.id !== pickup.donor_id && req.user.id !== pickup.ngo_id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to pickup details.'
      });
    }

    return res.status(200).json({
      success: true,
      data: pickup
    });
  } catch (err) {
    next(err);
  }
};

export const updatePickupStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!['scheduled', 'in_transit', 'collected', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pickup status.'
      });
    }

    const pickups = await query('SELECT * FROM pickups WHERE id = ?', [id]);
    if (!pickups || pickups.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pickup not found.'
      });
    }

    const pickup = pickups[0];

    // Check authorization: must be donor, NGO or admin
    if (req.user.role !== 'admin' && req.user.id !== pickup.donor_id && req.user.id !== pickup.ngo_id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to modify this pickup.'
      });
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    if (status === 'collected' || status === 'completed') {
      // Mark pickup as completed
      await query(
        'UPDATE pickups SET pickup_status = ?, collected_at = COALESCE(collected_at, ?), completed_at = ?, notes = COALESCE(?, notes) WHERE id = ?',
        ['completed', nowStr, nowStr, notes, id]
      );

      // Update donation_requests
      await query('UPDATE donation_requests SET status = ? WHERE id = ?', ['completed', pickup.request_id]);

      // Update donations
      await query('UPDATE donations SET status = ? WHERE id = ?', ['completed', pickup.donation_id]);

      // Record history
      await query(
        'INSERT INTO donation_status_history (donation_id, request_id, changed_by, old_status, new_status) VALUES (?, ?, ?, ?, ?)',
        [pickup.donation_id, pickup.request_id, req.user.id, 'reserved', 'completed']
      );

      // Notify both parties
      await query(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
        [
          pickup.donor_id,
          'Donation Collection Completed!',
          `Food handover for "${pickup.donation_title}" has been successfully completed. Thank you for preventing food waste!`
        ]
      );

      await query(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
        [
          pickup.ngo_id,
          'Donation Successfully Collected & Completed!',
          `You have confirmed pickup of "${pickup.donation_title}". The food is ready to nourish communities in need.`
        ]
      );

      return res.status(200).json({
        success: true,
        message: 'Pickup and donation marked completed successfully.'
      });
    }

    // Other status updates (e.g. in_transit, scheduled)
    await query(
      'UPDATE pickups SET pickup_status = ?, notes = COALESCE(?, notes) WHERE id = ?',
      [status, notes, id]
    );

    return res.status(200).json({
      success: true,
      message: `Pickup status updated to ${status}.`
    });
  } catch (err) {
    next(err);
  }
};
