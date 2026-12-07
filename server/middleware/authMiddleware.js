import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token missing or invalid format.'
      });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'super_secret_foodbridge_jwt_key_2026_innovation_and_design_thinking';

    const decoded = jwt.verify(token, secret);
    
    // Check user in database
    const users = await query('SELECT * FROM users WHERE id = ?', [decoded.id]);
    if (!users || users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'The account associated with this token no longer exists.'
      });
    }

    const user = users[0];
    if (user.account_status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by administration. Please contact support.'
      });
    }

    // Attach user and organization info
    const orgs = await query('SELECT * FROM organizations WHERE user_id = ?', [user.id]);
    req.user = {
      ...user,
      organization: orgs && orgs.length > 0 ? orgs[0] : null
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid authorization token.'
    });
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'super_secret_foodbridge_jwt_key_2026_innovation_and_design_thinking';
    const decoded = jwt.verify(token, secret);
    const users = await query('SELECT * FROM users WHERE id = ?', [decoded.id]);
    if (users && users.length > 0) {
      const orgs = await query('SELECT * FROM organizations WHERE user_id = ?', [users[0].id]);
      req.user = {
        ...users[0],
        organization: orgs && orgs.length > 0 ? orgs[0] : null
      };
    }
    next();
  } catch (err) {
    // Continue unauthenticated on error
    next();
  }
};
