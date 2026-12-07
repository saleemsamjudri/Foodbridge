import { query, transaction } from '../config/db.js';

export const createRequest = async (req, res, next) => {
  try {
    const { donation_id, requested_quantity, message } = req.body;

    if (!donation_id) {
      return res.status(400).json({
        success: false,
        message: 'Donation ID is required.'
      });
    }

    // Verify donation exists and is available
    const donations = await query('SELECT * FROM donations WHERE id = ?', [donation_id]);
    if (!donations || donations.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found.'
      });
    }

    const donation = donations[0];

    if (donation.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: `This donation is no longer available (Status: ${donation.status}).`
      });
    }

    // Prevent duplicate active requests by the same NGO
    const existingRequests = await query(
      'SELECT * FROM donation_requests WHERE donation_id = ? AND ngo_id = ?',
      [donation_id, req.user.id]
    );

    const activeRequest = existingRequests.find(r => ['pending', 'accepted'].includes(r.status));
    if (activeRequest) {
      return res.status(409).json({
        success: false,
        message: `You already have an active request for this donation (Status: ${activeRequest.status}).`
      });
    }

    // Validate requested quantity
    const qty = requested_quantity ? parseFloat(requested_quantity) : Number(donation.quantity);
    if (isNaN(qty) || qty <= 0 || qty > Number(donation.quantity)) {
      return res.status(400).json({
        success: false,
        message: `Requested quantity must be between 1 and available ${donation.quantity} ${donation.unit}.`
      });
    }

    // Insert request
    const result = await query(
      'INSERT INTO donation_requests (donation_id, ngo_id, requested_quantity, message, status) VALUES (?, ?, ?, ?, ?)',
      [donation_id, req.user.id, qty, message ? message.trim() : null, 'pending']
    );

    const requestId = result.insertId;

    // Send in-app notification to the Donor
    const ngoName = req.user.organization ? req.user.organization.organization_name : req.user.full_name;
    await query(
      'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
      [
        donation.donor_id,
        'New Food Donation Request',
        `${ngoName} has requested ${qty} ${donation.unit} of "${donation.title}". Please review the request in your dashboard.`
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Donation request submitted successfully. The donor has been notified.',
      requestId
    });
  } catch (err) {
    next(err);
  }
};

export const getMyRequests = async (req, res, next) => {
  try {
    let requests = [];
    if (req.user.role === 'ngo') {
      requests = await query('SELECT * FROM donation_requests WHERE ngo_id = ?', [req.user.id]);
    } else if (req.user.role === 'donor') {
      requests = await query('SELECT * FROM donation_requests WHERE donor_id = ?', [req.user.id]);
    } else if (req.user.role === 'admin') {
      requests = await query('SELECT * FROM donation_requests');
    }

    requests.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return res.status(200).json({
      success: true,
      data: requests
    });
  } catch (err) {
    next(err);
  }
};

export const getRequestById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const requests = await query('SELECT * FROM donation_requests WHERE id = ?', [id]);

    if (!requests || requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Request not found.'
      });
    }

    const request = requests[0];

    // Authorization check: must be donor, requesting NGO, or admin
    if (req.user.role !== 'admin' && req.user.id !== request.ngo_id && req.user.id !== request.donor_id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this request.'
      });
    }

    // Fetch pickup and history
    const pickups = await query('SELECT * FROM pickups WHERE request_id = ?', [request.id]);
    const history = await query('SELECT * FROM donation_status_history WHERE donation_id = ?', [request.donation_id]);

    return res.status(200).json({
      success: true,
      data: {
        ...request,
        pickup: pickups && pickups.length > 0 ? pickups[0] : null,
        history
      }
    });
  } catch (err) {
    next(err);
  }
};

export const updateRequestStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, scheduled_at, pickup_notes } = req.body;

    if (!['accepted', 'rejected', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request status update.'
      });
    }

    const requests = await query('SELECT * FROM donation_requests WHERE id = ?', [id]);
    if (!requests || requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donation request not found.'
      });
    }

    const request = requests[0];
    const donations = await query('SELECT * FROM donations WHERE id = ?', [request.donation_id]);
    const donation = donations && donations.length > 0 ? donations[0] : null;

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Associated donation record missing.'
      });
    }

    // Role and permission checks
    if (status === 'cancelled') {
      // NGO can cancel their own pending request
      if (req.user.id !== request.ngo_id && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only the requesting NGO can cancel this request.'
        });
      }

      await query('UPDATE donation_requests SET status = ? WHERE id = ?', ['cancelled', id]);
      return res.status(200).json({
        success: true,
        message: 'Request cancelled successfully.'
      });
    }

    // Accept or Reject: Donor only
    if (req.user.id !== donation.donor_id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the food donor can accept or reject this request.'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This request has already been ${request.status}.`
      });
    }

    // Handle ACCEPT
    if (status === 'accepted') {
      if (donation.status !== 'available') {
        return res.status(400).json({
          success: false,
          message: `Cannot accept request. Donation is no longer available (current status: ${donation.status}).`
        });
      }

      // Update donation status to reserved
      await query('UPDATE donations SET status = ? WHERE id = ?', ['reserved', donation.id]);

      // Update request status to accepted
      await query('UPDATE donation_requests SET status = ? WHERE id = ?', ['accepted', id]);

      // Schedule pickup
      const pickupTime = scheduled_at || new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString().replace('T', ' ').substring(0, 19);
      await query(
        'INSERT INTO pickups (request_id, scheduled_at, pickup_status, notes) VALUES (?, ?, ?, ?)',
        [id, pickupTime, 'scheduled', pickup_notes || 'Pickup coordinated and scheduled.']
      );

      // Log status history
      await query(
        'INSERT INTO donation_status_history (donation_id, request_id, changed_by, old_status, new_status) VALUES (?, ?, ?, ?, ?)',
        [donation.id, id, req.user.id, 'available', 'reserved']
      );

      // Notify NGO that request is approved
      await query(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
        [
          request.ngo_id,
          'Donation Request Approved! Pickup Scheduled',
          `Your request for "${donation.title}" has been accepted! The private pickup address and donor contact details are now unlocked in your dashboard.`
        ]
      );

      return res.status(200).json({
        success: true,
        message: 'Donation request accepted! Pickup scheduled and address unlocked for the NGO.'
      });
    }

    // Handle REJECT
    if (status === 'rejected') {
      await query('UPDATE donation_requests SET status = ? WHERE id = ?', ['rejected', id]);

      await query(
        'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
        [
          request.ngo_id,
          'Donation Request Declined',
          `Unfortunately, the donor was unable to fulfill your request for "${donation.title}". Please explore other available surplus listings.`
        ]
      );

      return res.status(200).json({
        success: true,
        message: 'Request declined.'
      });
    }
  } catch (err) {
    next(err);
  }
};
