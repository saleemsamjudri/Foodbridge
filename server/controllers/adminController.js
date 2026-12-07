import { query } from '../config/db.js';

export const getAdminDashboard = async (req, res, next) => {
  try {
    const users = await query('SELECT * FROM users');
    const orgs = await query('SELECT * FROM organizations');
    const donations = await query('SELECT * FROM donations');
    const requests = await query('SELECT * FROM donation_requests');
    const reports = await query('SELECT * FROM reports');

    const totalDonors = users.filter(u => u.role === 'donor').length;
    const totalNGOs = users.filter(u => u.role === 'ngo').length;
    const pendingVerifications = orgs.filter(o => o.verification_status === 'pending').length;
    
    const activeDonations = donations.filter(d => d.status === 'available').length;
    const completedDonations = donations.filter(d => d.status === 'completed').length;
    const reservedDonations = donations.filter(d => d.status === 'reserved').length;

    const totalKg = donations
      .filter(d => d.status === 'completed' && d.unit === 'Kilograms')
      .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

    const totalServings = donations
      .filter(d => d.status === 'completed' && d.unit === 'Servings')
      .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

    // Distribution by category
    const categoryCounts = {};
    donations.forEach(d => {
      categoryCounts[d.category] = (categoryCounts[d.category] || 0) + 1;
    });

    const categoryData = Object.keys(categoryCounts).map(cat => ({
      name: cat,
      count: categoryCounts[cat]
    }));

    // Monthly rescue activity mock trend based on current records
    const monthlyData = [
      { month: 'Jun', donations: 12, foodKg: 280 },
      { month: 'Jul', donations: 19, foodKg: 410 },
      { month: 'Aug', donations: 24, foodKg: 520 },
      { month: 'Sep', donations: 31, foodKg: 690 },
      { month: 'Oct', donations: 42, foodKg: 870 },
      { month: 'Nov', donations: donations.length, foodKg: Math.round(totalKg) || 120 }
    ];

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers: users.length,
        totalDonors,
        totalNGOs,
        pendingVerifications,
        activeDonations,
        completedDonations,
        reservedDonations,
        totalRequests: requests.length,
        pendingReports: reports.filter(r => r.status === 'pending').length,
        totalFoodKg: Math.round(totalKg),
        totalServings: Math.round(totalServings)
      },
      categoryData,
      monthlyData
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    let users = await query('SELECT * FROM users JOIN organizations');

    if (role && role !== 'all') {
      users = users.filter(u => u.role === role);
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      users = users.filter(u => 
        u.full_name.toLowerCase().includes(q) || 
        u.email.toLowerCase().includes(q) ||
        (u.organization_name && u.organization_name.toLowerCase().includes(q))
      );
    }

    // Strip password hashes
    users = users.map(u => {
      const { password_hash, ...safe } = u;
      return safe;
    });

    return res.status(200).json({
      success: true,
      data: users
    });
  } catch (err) {
    next(err);
  }
};

export const updateAccountStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { account_status } = req.body;

    if (!['pending_verification', 'verified', 'rejected', 'suspended'].includes(account_status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account status.'
      });
    }

    await query('UPDATE users SET account_status = ? WHERE id = ?', [account_status, id]);

    return res.status(200).json({
      success: true,
      message: `User account status updated to ${account_status}.`
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminOrganizations = async (req, res, next) => {
  try {
    const { status } = req.query;
    let orgs = await query('SELECT * FROM organizations');

    if (status && status !== 'all') {
      orgs = orgs.filter(o => o.verification_status === status);
    }

    return res.status(200).json({
      success: true,
      data: orgs
    });
  } catch (err) {
    next(err);
  }
};

export const verifyOrganization = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { verification_status } = req.body;

    if (!['verified', 'rejected'].includes(verification_status)) {
      return res.status(400).json({
        success: false,
        message: 'Verification status must be "verified" or "rejected".'
      });
    }

    const orgs = await query('SELECT * FROM organizations WHERE id = ?', [id]);
    if (!orgs || orgs.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Organization record not found.'
      });
    }

    const org = orgs[0];

    // Update organization verification
    await query('UPDATE organizations SET verification_status = ? WHERE id = ?', [verification_status, id]);

    // Update corresponding user account status
    const newAccountStatus = verification_status === 'verified' ? 'verified' : 'rejected';
    await query('UPDATE users SET account_status = ? WHERE id = ?', [newAccountStatus, org.user_id]);

    // Send notification to the NGO user
    const title = verification_status === 'verified' 
      ? 'NGO Verification Approved!' 
      : 'NGO Verification Update';

    const message = verification_status === 'verified'
      ? `Congratulations! Your organization (${org.organization_name}) has been verified. You can now request surplus food donations.`
      : `Your registration documents could not be verified at this time. Please contact support@foodbridge.org for assistance.`;

    await query(
      'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
      [org.user_id, title, message]
    );

    return res.status(200).json({
      success: true,
      message: `Organization successfully ${verification_status}.`
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminReports = async (req, res, next) => {
  try {
    const reports = await query('SELECT * FROM reports');
    return res.status(200).json({
      success: true,
      data: reports
    });
  } catch (err) {
    next(err);
  }
};

export const updateReportStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'reviewed', 'resolved', 'dismissed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report status.'
      });
    }

    await query('UPDATE reports SET status = ? WHERE id = ?', [status, id]);

    return res.status(200).json({
      success: true,
      message: `Report status updated to ${status}.`
    });
  } catch (err) {
    next(err);
  }
};
