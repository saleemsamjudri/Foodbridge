import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

const generateToken = (id, role) => {
  const secret = process.env.JWT_SECRET || 'super_secret_foodbridge_jwt_key_2026_innovation_and_design_thinking';
  return jwt.sign({ id, role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

export const register = async (req, res, next) => {
  try {
    const {
      full_name,
      email,
      password,
      confirm_password,
      phone,
      role,
      organization_name,
      registration_number,
      organization_type,
      address,
      city
    } = req.body;

    // Validation
    if (!full_name || !email || !password || !phone || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required registration fields.'
      });
    }

    if (!['donor', 'ngo'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role specified. Role must be "donor" or "ngo".'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.'
      });
    }

    if (confirm_password && password !== confirm_password) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.'
      });
    }

    // Role specific validation
    if (role === 'ngo' && !registration_number) {
      return res.status(400).json({
        success: false,
        message: 'NGO registration number is required for official verification.'
      });
    }

    // Check duplicate email
    const existing = await query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing && existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.'
      });
    }

    // Hash password with bcrypt
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Initial account status
    // Donors can start immediately as verified; NGOs require verification to request food
    const account_status = role === 'donor' ? 'verified' : 'pending_verification';
    const org_status = role === 'donor' ? 'verified' : 'pending';

    // Insert user
    const userResult = await query(
      'INSERT INTO users (full_name, email, password_hash, phone, role, account_status) VALUES (?, ?, ?, ?, ?, ?)',
      [full_name.trim(), email.trim().toLowerCase(), password_hash, phone.trim(), role, account_status]
    );

    const userId = userResult.insertId;

    // Insert organization
    const orgResult = await query(
      'INSERT INTO organizations (user_id, organization_name, registration_number, organization_type, address, city, verification_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        userId,
        organization_name ? organization_name.trim() : full_name.trim(),
        registration_number ? registration_number.trim() : (role === 'donor' ? 'DONOR-DIRECT' : 'PENDING'),
        organization_type || (role === 'donor' ? 'Food Donor' : 'Community NGO'),
        address ? address.trim() : 'Unspecified',
        city ? city.trim() : 'Bengaluru',
        org_status
      ]
    );

    // If NGO, create an admin alert notification
    if (role === 'ngo') {
      const admins = await query("SELECT id FROM users WHERE role = 'admin'");
      if (admins && admins.length > 0) {
        for (const admin of admins) {
          await query(
            'INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)',
            [
              admin.id,
              'New NGO Awaiting Verification',
              `${organization_name || full_name} (${city}) has registered and submitted registration number ${registration_number}. Please verify.`
            ]
          );
        }
      }
    }

    const token = generateToken(userId, role);

    const userRecord = {
      id: userId,
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role,
      account_status,
      organization: {
        id: orgResult.insertId,
        organization_name: organization_name ? organization_name.trim() : full_name.trim(),
        registration_number: registration_number ? registration_number.trim() : 'N/A',
        organization_type: organization_type || (role === 'donor' ? 'Food Donor' : 'Community NGO'),
        address: address || '',
        city: city || 'San Francisco',
        verification_status: org_status
      }
    };

    return res.status(201).json({
      success: true,
      message: role === 'ngo' 
        ? 'Registration successful! Your NGO account has been created and is currently pending verification.' 
        : 'Registration successful! Welcome to FoodBridge.',
      token,
      user: userRecord
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const users = await query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (!users || users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const user = users[0];

    // Check account suspension
    if (user.account_status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by administration. Please contact support.'
      });
    }

    // Verify password with bcrypt
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Fetch organization info
    const orgs = await query('SELECT * FROM organizations WHERE user_id = ?', [user.id]);

    const token = generateToken(user.id, user.role);

    const userRecord = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      account_status: user.account_status,
      created_at: user.created_at,
      organization: orgs && orgs.length > 0 ? orgs[0] : null
    };

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: userRecord
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = { ...req.user };
    delete user.password_hash;
    return res.status(200).json({
      success: true,
      user
    });
  } catch (err) {
    next(err);
  }
};

export const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.'
  });
};
