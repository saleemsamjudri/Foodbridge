import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.resolve(__dirname, '../../database/foodbridge.json');

let pool = null;
let useFallback = false;

// Default seed state for fallback store
const getInitialSeedState = () => ({
  users: [
    {
      id: 1,
      full_name: 'System Administrator',
      email: 'admin@foodbridge.org',
      password_hash: '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.',
      phone: '+91 80 4567 3663',
      role: 'admin',
      account_status: 'verified',
      created_at: '2026-11-01 09:00:00'
    },
    {
      id: 2,
      full_name: 'The Oberoi Grand Banquet',
      email: 'chef.marcus@grandregency.com',
      password_hash: '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.',
      phone: '+91 98450 11223',
      role: 'donor',
      account_status: 'verified',
      created_at: '2026-11-02 10:30:00'
    },
    {
      id: 3,
      full_name: 'Artisan Bakery & Sweets',
      email: 'elena@artisanbakery.com',
      password_hash: '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.',
      phone: '+91 98450 33445',
      role: 'donor',
      account_status: 'verified',
      created_at: '2026-11-03 11:15:00'
    },
    {
      id: 4,
      full_name: 'Hope Community Kitchen',
      email: 'director@hopekitchen.org',
      password_hash: '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.',
      phone: '+91 98800 55667',
      role: 'ngo',
      account_status: 'verified',
      created_at: '2026-11-04 14:00:00'
    },
    {
      id: 5,
      full_name: 'City Harvest Food Relief',
      email: 'sarah@cityharvestrelief.org',
      password_hash: '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.',
      phone: '+91 98200 77889',
      role: 'ngo',
      account_status: 'verified',
      created_at: '2026-11-05 16:20:00'
    },
    {
      id: 6,
      full_name: 'Green Meadow Farms Collective',
      email: 'contact@greenmeadowfarms.org',
      password_hash: '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.',
      phone: '+91 98440 99001',
      role: 'ngo',
      account_status: 'pending_verification',
      created_at: '2026-11-18 11:00:00'
    }
  ],
  organizations: [
    {
      id: 1,
      user_id: 1,
      organization_name: 'FoodBridge National Governance Board',
      registration_number: 'FB-HQ-IN',
      organization_type: 'Platform Governance',
      address: '100 Innovation Hub, MG Road',
      city: 'Bengaluru',
      verification_status: 'verified',
      created_at: '2026-11-01 09:00:00'
    },
    {
      id: 2,
      user_id: 2,
      organization_name: 'The Oberoi Grand Banquet & Hospitality',
      registration_number: 'KA-CORP-882194',
      organization_type: 'Hotel & Banquet Catering',
      address: '742 Residency Road, Loading Bay 2',
      city: 'Bengaluru',
      verification_status: 'verified',
      created_at: '2026-11-02 10:30:00'
    },
    {
      id: 3,
      user_id: 3,
      organization_name: 'Artisan Sourdough & Patisserie',
      registration_number: 'KA-FSSAI-409112',
      organization_type: 'Artisan Bakery',
      address: '128 Brigade Road, Service Gate',
      city: 'Bengaluru',
      verification_status: 'verified',
      created_at: '2026-11-03 11:15:00'
    },
    {
      id: 4,
      user_id: 4,
      organization_name: 'Hope Community Kitchen & Shelter',
      registration_number: 'DARPAN-KA-2018-9923',
      organization_type: 'Community Kitchen & Shelter',
      address: '415 Koramangala 5th Block',
      city: 'Bengaluru',
      verification_status: 'verified',
      created_at: '2026-11-04 14:00:00'
    },
    {
      id: 5,
      user_id: 5,
      organization_name: 'City Harvest Food Relief Network',
      registration_number: 'DARPAN-MH-2020-7740',
      organization_type: 'Food Bank & Pantry',
      address: '920 Bandra Kurla Complex',
      city: 'Mumbai',
      verification_status: 'verified',
      created_at: '2026-11-05 16:20:00'
    },
    {
      id: 6,
      user_id: 6,
      organization_name: 'Green Meadow Farms Collective',
      registration_number: 'PEND-DARPAN-8840',
      organization_type: 'Community Food Pantry',
      address: '305 Indiranagar 100ft Road',
      city: 'Bengaluru',
      verification_status: 'pending',
      created_at: '2026-11-18 11:00:00'
    }
  ],
  donations: [
    {
      id: 1,
      donor_id: 2,
      title: 'Surplus Gourmet Basmati Biryani & Roasted Vegetables',
      description: 'Prepared for an evening corporate luncheon. Cleanly transferred directly to stainless insulated thermal carriers within 45 minutes of cooking. High protein roasted seasonal vegetables with lightly spiced basmati pilaf.',
      category: 'Cooked meals',
      quantity: 45.00,
      unit: 'Servings',
      preparation_datetime: '2026-11-26 13:30:00',
      storage_condition: 'Insulated warm',
      collection_deadline: '2026-11-27 22:00:00',
      pickup_address: '742 Residency Road, Loading Dock B',
      city: 'Bengaluru',
      image_path: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
      safety_declaration: 1,
      status: 'available',
      created_at: '2026-11-26 14:00:00',
      updated_at: '2026-11-26 14:00:00'
    },
    {
      id: 2,
      donor_id: 3,
      title: 'Freshly Baked Pav Buns & Whole Wheat Loaves',
      description: 'Unsold daily surplus artisan sourdough loaves, seeded rye baguettes, and country boules. Baked this morning in stone hearth ovens. Packed in clean food-safe paper bags.',
      category: 'Bakery',
      quantity: 30.00,
      unit: 'Packets',
      preparation_datetime: '2026-11-26 06:00:00',
      storage_condition: 'Room temperature',
      collection_deadline: '2026-11-28 18:00:00',
      pickup_address: '128 Brigade Road, Service Door',
      city: 'Bengaluru',
      image_path: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
      safety_declaration: 1,
      status: 'available',
      created_at: '2026-11-26 15:30:00',
      updated_at: '2026-11-26 15:30:00'
    },
    {
      id: 3,
      donor_id: 2,
      title: 'Assorted Farm Fresh Nagpur Oranges & Crisp Apples',
      description: 'Surplus intact fresh produce from seasonal banquet catering crate. Sorted and graded Grade A navel oranges, honeycrisp apples, and ripe lemons.',
      category: 'Fruits',
      quantity: 25.00,
      unit: 'Kilograms',
      preparation_datetime: '2026-11-26 08:00:00',
      storage_condition: 'Refrigerated',
      collection_deadline: '2026-11-29 20:00:00',
      pickup_address: '742 Residency Road, Kitchen Receiving Dock',
      city: 'Bengaluru',
      image_path: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=80',
      safety_declaration: 1,
      status: 'available',
      created_at: '2026-11-26 16:00:00',
      updated_at: '2026-11-26 16:00:00'
    },
    {
      id: 4,
      donor_id: 3,
      title: 'Individual Organic Poha & Muesli Breakfast Packs',
      description: 'Pre-portioned sealed packages of organic rolled oats, flax seeds, dried cranberries and roasted almonds. Clean, dry storage sealed boxes.',
      category: 'Packaged food',
      quantity: 50.00,
      unit: 'Packets',
      preparation_datetime: '2026-11-20 10:00:00',
      storage_condition: 'Room temperature',
      collection_deadline: '2026-11-30 18:00:00',
      pickup_address: '128 Brigade Road',
      city: 'Bengaluru',
      image_path: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=800&q=80',
      safety_declaration: 1,
      status: 'completed',
      created_at: '2026-11-22 10:00:00',
      updated_at: '2026-11-23 17:00:00'
    }
  ],
  donation_requests: [
    {
      id: 1,
      donation_id: 4,
      ngo_id: 4,
      requested_quantity: 50.00,
      message: 'Hope Kitchen serves 120 warm breakfasts daily to local families and unhoused residents. These shelf-stable oats are urgently needed.',
      status: 'completed',
      created_at: '2026-11-16 11:30:00',
      updated_at: '2026-11-16 17:00:00'
    }
  ],
  pickups: [
    {
      id: 1,
      request_id: 1,
      scheduled_at: '2026-11-16 16:00:00',
      collected_at: '2026-11-16 16:20:00',
      completed_at: '2026-11-16 17:00:00',
      pickup_status: 'completed',
      notes: 'Collected on time by Hope Kitchen van driver Dave. Inspection confirmed clean intact sealed packages.'
    }
  ],
  notifications: [
    {
      id: 1,
      user_id: 4,
      title: 'NGO Verification Approved',
      message: 'Welcome to FoodBridge! Your organization has been officially verified by administrators. You can now request surplus food donations.',
      is_read: 1,
      created_at: '2026-11-04 14:10:00'
    },
    {
      id: 2,
      user_id: 5,
      title: 'NGO Verification Approved',
      message: 'Welcome to FoodBridge! Your organization has been officially verified by administrators. You can now request surplus food donations.',
      is_read: 1,
      created_at: '2026-11-05 16:25:00'
    },
    {
      id: 3,
      user_id: 3,
      title: 'Donation Request Received',
      message: 'Hope Community Kitchen has requested 50 Packets of your listed donation.',
      is_read: 1,
      created_at: '2026-11-16 11:30:00'
    },
    {
      id: 4,
      user_id: 4,
      title: 'Donation Completed',
      message: 'Your collection of Individual Organic Oatmeal & Muesli Breakfast Packs has been completed. Thank you for rescuing food!',
      is_read: 1,
      created_at: '2026-11-16 17:00:00'
    },
    {
      id: 5,
      user_id: 1,
      title: 'New NGO Pending Verification',
      message: 'Green Meadow Farms Collective has registered and is awaiting admin credential verification.',
      is_read: 0,
      created_at: '2026-11-18 11:00:00'
    }
  ],
  reports: [],
  donation_status_history: [
    {
      id: 1,
      donation_id: 4,
      request_id: 1,
      changed_by: 3,
      old_status: 'available',
      new_status: 'reserved',
      changed_at: '2026-11-16 12:00:00'
    },
    {
      id: 2,
      donation_id: 4,
      request_id: 1,
      changed_by: 4,
      old_status: 'reserved',
      new_status: 'completed',
      changed_at: '2026-11-16 17:00:00'
    }
  ]
});

// Load or initialize fallback state
const loadFallbackData = () => {
  try {
    if (!fs.existsSync(DB_FILE_PATH)) {
      const initial = getInitialSeedState();
      fs.mkdirSync(path.dirname(DB_FILE_PATH), { recursive: true });
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading fallback DB, initializing new state:', err.message);
    const initial = getInitialSeedState();
    return initial;
  }
};

const saveFallbackData = (data) => {
  try {
    fs.mkdirSync(path.dirname(DB_FILE_PATH), { recursive: true });
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving fallback DB:', err.message);
    throw err;
  }
};

// Initialize DB connection
export const initDatabase = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'foodbridge',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 2000
    });

    const conn = await pool.getConnection();
    console.log('✓ Connected successfully to MySQL database "foodbridge"');
    conn.release();
    useFallback = false;
  } catch (err) {
    console.warn(`[DB Notice] MySQL server connection not available (${err.message}).`);
    console.warn('✓ Initializing persistent relational store (foodbridge.json) for seamless standalone execution.');
    useFallback = true;
    loadFallbackData();
  }
};

// Safe helper for parameterized queries
export const query = async (sql, params = []) => {
  if (!useFallback && pool) {
    try {
      const [rows] = await pool.query(sql, params);
      return rows;
    } catch (err) {
      console.error('MySQL query error, checking fallback:', err.message);
      throw err;
    }
  }

  // Fallback relational engine
  return executeFallbackQuery(sql, params);
};

// Fallback query executor matching MySQL behavior
const executeFallbackQuery = (sql, params = []) => {
  const db = loadFallbackData();
  const trimmed = sql.trim();
  const upper = trimmed.toUpperCase();

  // Handle transaction statements
  if (upper.startsWith('START TRANSACTION') || upper.startsWith('BEGIN') || upper.startsWith('COMMIT') || upper.startsWith('ROLLBACK')) {
    return { success: true };
  }

  // 1. SELECT queries
  if (upper.startsWith('SELECT')) {
    // Check which table is being queried
    if (upper.includes('FROM USERS')) {
      let results = [...db.users];
      // Attach organization if JOIN is present
      if (upper.includes('JOIN ORGANIZATIONS')) {
        results = results.map(u => {
          const org = db.organizations.find(o => o.user_id === u.id);
          return {
            ...u,
            organization_name: org ? org.organization_name : null,
            registration_number: org ? org.registration_number : null,
            organization_type: org ? org.organization_type : null,
            org_address: org ? org.address : null,
            org_city: org ? org.city : null,
            verification_status: org ? org.verification_status : null
          };
        });
      }

      // Filter by email
      if (upper.includes('WHERE EMAIL = ?') || upper.includes('WHERE U.EMAIL = ?')) {
        results = results.filter(u => u.email.toLowerCase() === (params[0] || '').toLowerCase());
      } else if (upper.includes('WHERE ID = ?') || upper.includes('WHERE U.ID = ?')) {
        results = results.filter(u => u.id === Number(params[0]));
      } else if (upper.includes('WHERE ROLE = ?')) {
        results = results.filter(u => u.role === params[0]);
      }
      return results;
    }

    if (upper.includes('FROM ORGANIZATIONS')) {
      let results = [...db.organizations];
      if (upper.includes('WHERE USER_ID = ?')) {
        results = results.filter(o => o.user_id === Number(params[0]));
      } else if (upper.includes('WHERE ID = ?')) {
        results = results.filter(o => o.id === Number(params[0]));
      } else if (upper.includes('WHERE VERIFICATION_STATUS = ?')) {
        results = results.filter(o => o.verification_status === params[0]);
      }
      return results;
    }

    if (upper.includes('FROM DONATIONS')) {
      let results = db.donations.map(d => {
        const donor = db.users.find(u => u.id === d.donor_id);
        const org = db.organizations.find(o => o.user_id === d.donor_id);
        return {
          ...d,
          donor_name: donor ? donor.full_name : 'Verified Donor',
          donor_phone: donor ? donor.phone : '',
          donor_email: donor ? donor.email : '',
          organization_name: org ? org.organization_name : 'Registered Food Donor'
        };
      });

      if (upper.includes('WHERE D.ID = ?') || upper.includes('WHERE ID = ?')) {
        results = results.filter(d => d.id === Number(params[0]));
      }
      if (upper.includes('WHERE DONOR_ID = ?') || upper.includes('WHERE D.DONOR_ID = ?')) {
        results = results.filter(d => d.donor_id === Number(params[0]));
      }
      return results;
    }

    if (upper.includes('FROM DONATION_REQUESTS')) {
      let results = db.donation_requests.map(r => {
        const donation = db.donations.find(d => d.id === r.donation_id) || {};
        const ngoUser = db.users.find(u => u.id === r.ngo_id) || {};
        const ngoOrg = db.organizations.find(o => o.user_id === r.ngo_id) || {};
        const donorUser = db.users.find(u => u.id === donation.donor_id) || {};
        const pickup = db.pickups.find(p => p.request_id === r.id) || null;
        return {
          ...r,
          donation_title: donation.title,
          donation_category: donation.category,
          donation_unit: donation.unit,
          donation_status: donation.status,
          pickup_address: donation.pickup_address,
          city: donation.city,
          donor_id: donation.donor_id,
          donor_name: donorUser.full_name,
          donor_phone: donorUser.phone,
          ngo_name: ngoOrg.organization_name || ngoUser.full_name,
          ngo_phone: ngoUser.phone,
          registration_number: ngoOrg.registration_number,
          pickup_id: pickup ? pickup.id : null,
          scheduled_at: pickup ? pickup.scheduled_at : null,
          pickup_status: pickup ? pickup.pickup_status : null
        };
      });

      if (upper.includes('WHERE R.ID = ?') || upper.includes('WHERE ID = ?')) {
        results = results.filter(r => r.id === Number(params[0]));
      } else if (upper.includes('WHERE R.NGO_ID = ?') || upper.includes('WHERE NGO_ID = ?')) {
        results = results.filter(r => r.ngo_id === Number(params[0]));
      } else if (upper.includes('WHERE DONOR_ID = ?') || upper.includes('WHERE D.DONOR_ID = ?')) {
        results = results.filter(r => r.donor_id === Number(params[0]));
      } else if (upper.includes('WHERE DONATION_ID = ?')) {
        results = results.filter(r => r.donation_id === Number(params[0]));
      }
      return results;
    }

    if (upper.includes('FROM PICKUPS')) {
      let results = db.pickups.map(p => {
        const req = db.donation_requests.find(r => r.id === p.request_id) || {};
        const donation = db.donations.find(d => d.id === req.donation_id) || {};
        const donor = db.users.find(u => u.id === donation.donor_id) || {};
        const ngo = db.users.find(u => u.id === req.ngo_id) || {};
        const ngoOrg = db.organizations.find(o => o.user_id === req.ngo_id) || {};
        return {
          ...p,
          donation_id: donation.id,
          donation_title: donation.title,
          requested_quantity: req.requested_quantity,
          unit: donation.unit,
          pickup_address: donation.pickup_address,
          city: donation.city,
          donor_id: donation.donor_id,
          donor_name: donor.full_name,
          donor_phone: donor.phone,
          ngo_id: req.ngo_id,
          ngo_name: ngoOrg.organization_name || ngo.full_name,
          ngo_phone: ngo.phone
        };
      });

      if (upper.includes('WHERE P.ID = ?') || upper.includes('WHERE ID = ?')) {
        results = results.filter(p => p.id === Number(params[0]));
      } else if (upper.includes('WHERE P.REQUEST_ID = ?') || upper.includes('WHERE REQUEST_ID = ?')) {
        results = results.filter(p => p.request_id === Number(params[0]));
      }
      return results;
    }

    if (upper.includes('FROM NOTIFICATIONS')) {
      let results = [...db.notifications];
      if (upper.includes('WHERE USER_ID = ?')) {
        results = results.filter(n => n.user_id === Number(params[0]));
      }
      results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return results;
    }

    if (upper.includes('FROM REPORTS')) {
      let results = db.reports.map(rep => {
        const reporter = db.users.find(u => u.id === rep.reported_by) || {};
        return {
          ...rep,
          reporter_name: reporter.full_name,
          reporter_email: reporter.email
        };
      });
      results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return results;
    }

    if (upper.includes('FROM DONATION_STATUS_HISTORY')) {
      let results = [...db.donation_status_history];
      if (upper.includes('WHERE DONATION_ID = ?')) {
        results = results.filter(h => h.donation_id === Number(params[0]));
      }
      return results;
    }

    // Default return empty array
    return [];
  }

  // 2. INSERT queries
  if (upper.startsWith('INSERT INTO')) {
    if (upper.includes('INTO USERS')) {
      const newId = db.users.length ? Math.max(...db.users.map(u => u.id)) + 1 : 1;
      const newUser = {
        id: newId,
        full_name: params[0],
        email: params[1],
        password_hash: params[2],
        phone: params[3],
        role: params[4],
        account_status: params[5] || 'pending_verification',
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      db.users.push(newUser);
      saveFallbackData(db);
      return { insertId: newId, affectedRows: 1 };
    }

    if (upper.includes('INTO ORGANIZATIONS')) {
      const newId = db.organizations.length ? Math.max(...db.organizations.map(o => o.id)) + 1 : 1;
      const newOrg = {
        id: newId,
        user_id: params[0],
        organization_name: params[1],
        registration_number: params[2],
        organization_type: params[3],
        address: params[4],
        city: params[5],
        verification_status: params[6] || 'pending',
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      db.organizations.push(newOrg);
      saveFallbackData(db);
      return { insertId: newId, affectedRows: 1 };
    }

    if (upper.includes('INTO DONATIONS')) {
      const newId = db.donations.length ? Math.max(...db.donations.map(d => d.id)) + 1 : 1;
      const newDonation = {
        id: newId,
        donor_id: params[0],
        title: params[1saveFallbackData],
        description: params[2],
        category: params[3],
        quantity: Number(params[4]),
        unit: params[5],
        preparation_datetime: params[6],
        storage_condition: params[7],
        collection_deadline: params[8],
        pickup_address: params[9],
        city: params[10],
        image_path: params[11],
        safety_declaration: Number(params[12]),
        status: 'available',
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      db.donations.push(newDonation);
      (db);
      return { insertId: newId, affectedRows: 1 };
    }

    if (upper.includes('INTO DONATION_REQUESTS')) {
      const newId = db.donation_requests.length ? Math.max(...db.donation_requests.map(r => r.id)) + 1 : 1;
      const newReq = {
        id: newId,
        donation_id: Number(params[0]),
        ngo_id: Number(params[1]),
        requested_quantity: Number(params[2]),
        message: params[3],
        status: 'pending',
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      db.donation_requests.push(newReq);
      saveFallbackData(db);
      return { insertId: newId, affectedRows: 1 };
    }

    if (upper.includes('INTO PICKUPS')) {
      const newId = db.pickups.length ? Math.max(...db.pickups.map(p => p.id)) + 1 : 1;
      const newPickup = {
        id: newId,
        request_id: Number(params[0]),
        scheduled_at: params[1],
        collected_at: null,
        completed_at: null,
        pickup_status: 'scheduled',
        notes: params[2] || null
      };
      db.pickups.push(newPickup);
      saveFallbackData(db);
      return { insertId: newId, affectedRows: 1 };
    }

    if (upper.includes('INTO NOTIFICATIONS')) {
      const newId = db.notifications.length ? Math.max(...db.notifications.map(n => n.id)) + 1 : 1;
      const newNotif = {
        id: newId,
        user_id: Number(params[0]),
        title: params[1],
        message: params[2],
        is_read: 0,
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      db.notifications.push(newNotif);
      saveFallbackData(db);
      return { insertId: newId, affectedRows: 1 };
    }

    if (upper.includes('INTO REPORTS')) {
      const newId = db.reports.length ? Math.max(...db.reports.map(r => r.id)) + 1 : 1;
      const newReport = {
        id: newId,
        reported_by: Number(params[0]),
        target_type: params[1],
        target_id: Number(params[2]),
        reason: params[3],
        description: params[4],
        status: 'pending',
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      db.reports.push(newReport);
      saveFallbackData(db);
      return { insertId: newId, affectedRows: 1 };
    }

    if (upper.includes('INTO DONATION_STATUS_HISTORY')) {
      const newId = db.donation_status_history.length ? Math.max(...db.donation_status_history.map(h => h.id)) + 1 : 1;
      const newHist = {
        id: newId,
        donation_id: Number(params[0]),
        request_id: params[1] ? Number(params[1]) : null,
        changed_by: Number(params[2]),
        old_status: params[3],
        new_status: params[4],
        changed_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      db.donation_status_history.push(newHist);
      saveFallbackData(db);
      return { insertId: newId, affectedRows: 1 };
    }
  }

  // 3. UPDATE queries
  if (upper.startsWith('UPDATE')) {
    if (upper.includes('USERS')) {
      if (upper.includes('SET ACCOUNT_STATUS = ? WHERE ID = ?')) {
        const u = db.users.find(item => item.id === Number(params[1]));
        if (u) u.account_status = params[0];
      }
      saveFallbackData(db);
      return { affectedRows: 1 };
    }

    if (upper.includes('ORGANIZATIONS')) {
      if (upper.includes('SET VERIFICATION_STATUS = ? WHERE ID = ?') || upper.includes('SET VERIFICATION_STATUS = ? WHERE USER_ID = ?')) {
        const org = db.organizations.find(item => upper.includes('USER_ID') ? item.user_id === Number(params[1]) : item.id === Number(params[1]));
        if (org) org.verification_status = params[0];
      }
      saveFallbackData(db);
      return { affectedRows: 1 };
    }

    if (upper.includes('DONATIONS')) {
      if (upper.includes('SET STATUS = ? WHERE ID = ?')) {
        const d = db.donations.find(item => item.id === Number(params[1]));
        if (d) {
          d.status = params[0];
          d.updated_at = new Date().toISOString().replace('T', ' ').substring(0, 19);
        }
      }
      saveFallbackData(db);
      return { affectedRows: 1 };
    }

    if (upper.includes('DONATION_REQUESTS')) {
      if (upper.includes('SET STATUS = ? WHERE ID = ?')) {
        const r = db.donation_requests.find(item => item.id === Number(params[1]));
        if (r) {
          r.status = params[0];
          r.updated_at = new Date().toISOString().replace('T', ' ').substring(0, 19);
        }
      }
      saveFallbackData(db);
      return { affectedRows: 1 };
    }

    if (upper.includes('PICKUPS')) {
      const p = db.pickups.find(item => item.id === Number(params[params.length - 1]));
      if (p) {
        if (upper.includes('PICKUP_STATUS = ?')) p.pickup_status = params[0];
        if (upper.includes('COLLECTED_AT = NOW()') || upper.includes('COLLECTED_AT = ?')) p.collected_at = new Date().toISOString().replace('T', ' ').substring(0, 19);
        if (upper.includes('COMPLETED_AT = NOW()') || upper.includes('COMPLETED_AT = ?')) p.completed_at = new Date().toISOString().replace('T', ' ').substring(0, 19);
      }
      saveFallbackData(db);
      return { affectedRows: 1 };
    }

    if (upper.includes('NOTIFICATIONS')) {
      if (upper.includes('SET IS_READ = 1 WHERE ID = ?')) {
        const n = db.notifications.find(item => item.id === Number(params[0]));
        if (n) n.is_read = 1;
      } else if (upper.includes('SET IS_READ = 1 WHERE USER_ID = ?')) {
        db.notifications.forEach(n => {
          if (n.user_id === Number(params[0])) n.is_read = 1;
        });
      }
      saveFallbackData(db);
      return { affectedRows: 1 };
    }

    if (upper.includes('REPORTS')) {
      if (upper.includes('SET STATUS = ? WHERE ID = ?')) {
        const r = db.reports.find(item => item.id === Number(params[1]));
        if (r) r.status = params[0];
      }
      saveFallbackData(db);
      return { affectedRows: 1 };
    }
  }

  // 4. DELETE queries
  if (upper.startsWith('DELETE FROM')) {
    if (upper.includes('DONATIONS')) {
      db.donations = db.donations.filter(d => d.id !== Number(params[0]));
      saveFallbackData(db);
      return { affectedRows: 1 };
    }
  }

  return [];
};

// Safe transaction wrapper
export const transaction = async (callback) => {
  if (!useFallback && pool) {
    const conn = await pool.getConnection();
    await conn.beginTransaction();
    try {
      const result = await callback(conn);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  // When in fallback mode, invoke callback with our query method
  return callback({
    query: async (sql, params) => executeFallbackQuery(sql, params)
  });
};

export default {
  initDatabase,
  query,
  transaction
};