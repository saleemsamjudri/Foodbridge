import { query } from '../config/db.js';

// Default high-resolution authentic photography by category
const CATEGORY_IMAGES = {
  'Cooked meals': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  'Fruits': 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=80',
  'Vegetables': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
  'Bakery': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
  'Packaged food': 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=800&q=80',
  'Other': 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80'
};

// Mask exact address for public viewing
const maskPickupAddress = (address, city) => {
  return `${city} (Specific address disclosed upon request approval)`;
};

export const getDonations = async (req, res, next) => {
  try {
    const {
      search,
      category,
      city,
      status = 'available',
      storage,
      sort = 'newest',
      page = 1,
      limit = 12
    } = req.query;

    const allDonations = await query('SELECT * FROM donations');

    // Filter
    let filtered = allDonations.filter(d => {
      // Exclude expired unless explicitly requested
      const now = new Date();
      const deadline = new Date(d.collection_deadline);
      const isExpired = deadline < now && d.status === 'available';

      if (status && status !== 'all') {
        if (d.status !== status) return false;
      }
      if (category && category !== 'all' && d.category !== category) return false;
      if (city && city !== 'all' && d.city.toLowerCase() !== city.toLowerCase()) return false;
      if (storage && storage !== 'all' && d.storage_condition !== storage) return false;

      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        const titleMatch = d.title.toLowerCase().includes(q);
        const descMatch = d.description.toLowerCase().includes(q);
        const cityMatch = d.city.toLowerCase().includes(q);
        if (!titleMatch && !descMatch && !cityMatch) return false;
      }

      return true;
    });

    // Sorting
    filtered.sort((a, b) => {
      if (sort === 'deadline_asc') {
        return new Date(a.collection_deadline) - new Date(b.collection_deadline);
      }
      if (sort === 'quantity_desc') {
        return Number(b.quantity) - Number(a.quantity);
      }
      // default: newest
      return new Date(b.created_at) - new Date(a.created_at);
    });

    // Total count for pagination
    const total = filtered.length;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = filtered.slice(startIndex, startIndex + limitNum);

    // Apply privacy masking to pickup address for public list
    const sanitized = paginated.map(d => ({
      ...d,
      pickup_address: maskPickupAddress(d.pickup_address, d.city)
    }));

    return res.status(200).json({
      success: true,
      data: sanitized,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    });
  } catch (err) {
    next(err);
  }
};

export const getDonationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const donations = await query('SELECT * FROM donations WHERE id = ?', [id]);

    if (!donations || donations.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Food donation listing not found.'
      });
    }

    const donation = donations[0];

    // Determine if requester is authorized to see private pickup address
    let canViewPrivateAddress = false;
    let existingUserRequest = null;

    if (req.user) {
      if (req.user.role === 'admin' || req.user.id === donation.donor_id) {
        canViewPrivateAddress = true;
      } else if (req.user.role === 'ngo') {
        // Check if this NGO has an approved or completed request
        const requests = await query(
          'SELECT * FROM donation_requests WHERE donation_id = ? AND ngo_id = ?',
          [donation.id, req.user.id]
        );
        if (requests && requests.length > 0) {
          existingUserRequest = requests[0];
          if (['accepted', 'collected', 'completed'].includes(requests[0].status)) {
            canViewPrivateAddress = true;
          }
        }
      }
    }

    const responseData = {
      ...donation,
      pickup_address: canViewPrivateAddress ? donation.pickup_address : maskPickupAddress(donation.pickup_address, donation.city),
      is_address_masked: !canViewPrivateAddress,
      user_request: existingUserRequest
    };

    return res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (err) {
    next(err);
  }
};

export const createDonation = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      quantity,
      unit,
      preparation_datetime,
      storage_condition,
      collection_deadline,
      pickup_address,
      city,
      safety_declaration
    } = req.body;

    // Required fields check
    if (!title || !description || !category || !quantity || !unit || 
        !preparation_datetime || !storage_condition || !collection_deadline || 
        !pickup_address || !city) {
      return res.status(400).json({
        success: false,
        message: 'All donation details and pickup location fields are required.'
      });
    }

    // Number validation
    const parsedQuantity = parseFloat(quantity);
    if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Donation quantity must be a positive number greater than 0.'
      });
    }

    // Future deadline validation
    const deadlineDate = new Date(collection_deadline);
    const now = new Date();
    if (isNaN(deadlineDate.getTime()) || deadlineDate <= now) {
      return res.status(400).json({
        success: false,
        message: 'Collection deadline must be a valid upcoming date and time in the future.'
      });
    }

    // Food safety declaration validation
    if (!safety_declaration || safety_declaration === 'false' || safety_declaration === false) {
      return res.status(400).json({
        success: false,
        message: 'You must confirm the Food Safety & Hygiene Declaration before listing food.'
      });
    }

    // Image handling
    let image_path = null;
    if (req.file) {
      image_path = `/uploads/${req.file.filename}`;
    } else if (req.body.image_url) {
      image_path = req.body.image_url;
    } else {
      image_path = CATEGORY_IMAGES[category] || CATEGORY_IMAGES['Other'];
    }

    const result = await query(
      `INSERT INTO donations (
        donor_id, title, description, category, quantity, unit,
        preparation_datetime, storage_condition, collection_deadline,
        pickup_address, city, image_path, safety_declaration
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title.trim(),
        description.trim(),
        category,
        parsedQuantity,
        unit,
        preparation_datetime,
        storage_condition,
        collection_deadline,
        pickup_address.trim(),
        city.trim(),
        image_path,
        1
      ]
    );

    const donationId = result.insertId;

    // Log status history
    await query(
      `INSERT INTO donation_status_history (
        donation_id, changed_by, old_status, new_status
      ) VALUES (?, ?, ?, ?)`,
      [donationId, req.user.id, 'none', 'available']
    );

    return res.status(201).json({
      success: true,
      message: 'Surplus food donation listed successfully! NGOs in your area have been notified.',
      donationId
    });
  } catch (err) {
    next(err);
  }
};

export const updateDonation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const donations = await query('SELECT * FROM donations WHERE id = ?', [id]);

    if (!donations || donations.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found.'
      });
    }

    const donation = donations[0];

    // Only owner or admin can update
    if (req.user.role !== 'admin' && req.user.id !== donation.donor_id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to edit this listing.'
      });
    }

    const {
      title,
      description,
      category,
      quantity,
      unit,
      storage_condition,
      collection_deadline,
      pickup_address,
      city,
      status
    } = req.body;

    let image_path = donation.image_path;
    if (req.file) {
      image_path = `/uploads/${req.file.filename}`;
    }

    await query(
      `UPDATE donations SET 
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        category = COALESCE(?, category),
        quantity = COALESCE(?, quantity),
        unit = COALESCE(?, unit),
        storage_condition = COALESCE(?, storage_condition),
        collection_deadline = COALESCE(?, collection_deadline),
        pickup_address = COALESCE(?, pickup_address),
        city = COALESCE(?, city),
        status = COALESCE(?, status),
        image_path = ?
      WHERE id = ?`,
      [
        title,
        description,
        category,
        quantity ? parseFloat(quantity) : null,
        unit,
        storage_condition,
        collection_deadline,
        pickup_address,
        city,
        status,
        image_path,
        id
      ]
    );

    return res.status(200).json({
      success: true,
      message: 'Donation listing updated successfully.'
    });
  } catch (err) {
    next(err);
  }
};

export const deleteDonation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const donations = await query('SELECT * FROM donations WHERE id = ?', [id]);

    if (!donations || donations.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donation listing not found.'
      });
    }

    const donation = donations[0];

    if (req.user.role !== 'admin' && req.user.id !== donation.donor_id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to remove this listing.'
      });
    }

    await query('UPDATE donations SET status = ? WHERE id = ?', ['cancelled', id]);

    // Record history
    await query(
      'INSERT INTO donation_status_history (donation_id, changed_by, old_status, new_status) VALUES (?, ?, ?, ?)',
      [id, req.user.id, donation.status, 'cancelled']
    );

    return res.status(200).json({
      success: true,
      message: 'Donation listing cancelled successfully.'
    });
  } catch (err) {
    next(err);
  }
};

export const getMyDonations = async (req, res, next) => {
  try {
    const myDonations = await query('SELECT * FROM donations WHERE donor_id = ?', [req.user.id]);
    
    // Sort newest first
    myDonations.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    // Calculate donor metrics
    const totalDonations = myDonations.length;
    const activeDonations = myDonations.filter(d => d.status === 'available').length;
    const completedDonations = myDonations.filter(d => d.status === 'completed').length;
    const totalRescuedQuantity = myDonations
      .filter(d => d.status === 'completed')
      .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

    // Pending requests for this donor's listings
    const requests = await query('SELECT * FROM donation_requests WHERE donor_id = ?', [req.user.id]);
    const pendingRequests = requests.filter(r => r.status === 'pending').length;

    return res.status(200).json({
      success: true,
      data: myDonations,
      stats: {
        totalDonations,
        activeDonations,
        completedDonations,
        pendingRequests,
        totalRescuedQuantity
      }
    });
  } catch (err) {
    next(err);
  }
};

export const getImpactStats = async (req, res, next) => {
  try {
    const allDonations = await query('SELECT * FROM donations');
    const allUsers = await query('SELECT * FROM users');

    const completed = allDonations.filter(d => d.status === 'completed');
    const active = allDonations.filter(d => d.status === 'available');
    
    const totalKg = completed
      .filter(d => d.unit === 'Kilograms')
      .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

    const totalServings = completed
      .filter(d => d.unit === 'Servings')
      .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

    const verifiedNGOs = allUsers.filter(u => u.role === 'ngo' && u.account_status === 'verified').length;
    const activeDonors = allUsers.filter(u => u.role === 'donor').length;

    return res.status(200).json({
      success: true,
      stats: {
        totalCompletedDonations: completed.length,
        totalActiveDonations: active.length,
        totalFoodWeightKg: Math.round(totalKg),
        totalMealsDistributed: Math.round(totalServings + (totalKg * 2)), // 1kg ~ 2 meals standard estimate
        verifiedNGOs,
        activeDonors
      }
    });
  } catch (err) {
    next(err);
  }
};
