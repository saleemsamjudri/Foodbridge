import http from 'http';
import app from '../app.js';
import { initDatabase } from '../config/db.js';

// Simple fetch-like helper using native Node.js http
function request(serverPort, path, options = {}) {
  return new Promise((resolve, reject) => {
    const { method = 'GET', headers = {}, body = null } = options;
    const reqHeaders = { ...headers };
    let payload = null;

    if (body && typeof body === 'object') {
      payload = JSON.stringify(body);
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request({
      hostname: 'localhost',
      port: serverPort,
      path,
      method,
      headers: reqHeaders
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, data: json });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, text: data });
        }
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTestSuite() {
  console.log('\n======================================================');
  console.log('  FOODBRIDGE END-TO-END QA & INTEGRATION TEST SUITE');
  console.log('======================================================\n');

  await initDatabase();

  const server = app.listen(0);
  const port = server.address().port;
  console.log(`✓ Test runner listening on dynamic port: ${port}\n`);

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passedTests++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  try {
    // ----------------------------------------------------
    // 1. NEGATIVE & SECURITY TESTS
    // ----------------------------------------------------
    console.log('[Phase 1: Negative, Security & Validation Tests]');

    // Test 1.1: Invalid password (<8 chars)
    const resInvalidPass = await request(port, '/api/auth/register', {
      method: 'POST',
      body: {
        full_name: 'Short Pass User',
        email: 'shortpass@test.com',
        password: '123',
        phone: '+15551234',
        role: 'donor'
      }
    });
    assert(resInvalidPass.status === 400, 'Registration rejects passwords < 8 characters');

    // Test 1.2: Invalid role
    const resInvalidRole = await request(port, '/api/auth/register', {
      method: 'POST',
      body: {
        full_name: 'Hacker User',
        email: 'hacker@test.com',
        password: 'Password@123',
        phone: '+15551234',
        role: 'superadmin'
      }
    });
    assert(resInvalidRole.status === 400, 'Registration rejects invalid roles');

    // Test 1.3: Login with invalid password
    const resWrongPass = await request(port, '/api/auth/login', {
      method: 'POST',
      body: {
        email: 'admin@foodbridge.org',
        password: 'WrongPassword999!'
      }
    });
    assert(resWrongPass.status === 401, 'Login rejects incorrect password with 401');

    // Test 1.4: Unauthorized access without token
    const resNoToken = await request(port, '/api/admin/dashboard');
    assert(resNoToken.status === 401, 'Protected admin route rejects unauthenticated access with 401');

    // Test 1.5: Non-admin accessing admin route
    const donorLoginRes = await request(port, '/api/auth/login', {
      method: 'POST',
      body: { email: 'chef.marcus@grandregency.com', password: 'Password@123' }
    });
    if (!donorLoginRes.data?.token) {
      console.log('donorLoginRes debug:', donorLoginRes.status, donorLoginRes.data);
    }
    const donorToken = donorLoginRes.data.token;
    const resForbiddenAdmin = await request(port, '/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${donorToken}` }
    });
    if (resForbiddenAdmin.status !== 403) {
      console.log('resForbiddenAdmin debug:', resForbiddenAdmin.status, resForbiddenAdmin.data);
    }
    assert(resForbiddenAdmin.status === 403, 'Role authorization forbids donor from accessing admin dashboard with 403');

    // Test 1.6: Past deadline rejection
    const resPastDeadline = await request(port, '/api/donations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${donorToken}` },
      body: {
        title: 'Expired Food',
        description: 'Test',
        category: 'Cooked meals',
        quantity: 10,
        unit: 'Servings',
        preparation_datetime: '2026-01-01 10:00:00',
        storage_condition: 'Room temperature',
        collection_deadline: '2026-01-02 10:00:00',
        pickup_address: '123 Dock St',
        city: 'San Francisco',
        safety_declaration: true
      }
    });
    assert(resPastDeadline.status === 400, 'Donation creation rejects past collection deadline with 400');

    // Test 1.7: Missing safety declaration rejection
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').slice(0, 19);
    const resNoSafety = await request(port, '/api/donations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${donorToken}` },
      body: {
        title: 'Uncertified Food',
        description: 'Test',
        category: 'Cooked meals',
        quantity: 10,
        unit: 'Servings',
        preparation_datetime: new Date().toISOString().replace('T', ' ').slice(0, 19),
        storage_condition: 'Room temperature',
        collection_deadline: futureDate,
        pickup_address: '123 Dock St',
        city: 'San Francisco',
        safety_declaration: false
      }
    });
    assert(resNoSafety.status === 400, 'Donation creation rejects missing food safety declaration with 400');

    // Test 1.8: Unverified NGO cannot request donations
    const pendingNgoLogin = await request(port, '/api/auth/login', {
      method: 'POST',
      body: { email: 'contact@greenmeadowfarms.org', password: 'Password@123' }
    });
    const pendingNgoToken = pendingNgoLogin.data.token;
    const resPendingRequest = await request(port, '/api/requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${pendingNgoToken}` },
      body: { donation_id: 1, requested_quantity: 10, message: 'Need food' }
    });
    assert(resPendingRequest.status === 403, 'Unverified NGO is forbidden from submitting food requests with 403');

    // ----------------------------------------------------
    // 2. COMPLETE POSITIVE WORKFLOW (Step 1 -> Step 12)
    // ----------------------------------------------------
    console.log('\n[Phase 2: Complete Positive Donation & Redistribution Lifecycle]');

    // Step 1: Register new Donor
    const randomSuffix = Date.now();
    const donorEmail = `donor_${randomSuffix}@bistro.com`;
    const regDonor = await request(port, '/api/auth/register', {
      method: 'POST',
      body: {
        full_name: 'Bistro Executive Chef',
        email: donorEmail,
        password: 'Password@123',
        phone: '+1-555-8822',
        role: 'donor',
        organization_name: 'Artisan Bistro & Kitchen',
        organization_type: 'Fine Dining Restaurant',
        address: '500 Market Street, Receiving Bay 2',
        city: 'San Francisco'
      }
    });
    assert(regDonor.status === 201 && regDonor.data.token, 'Step 1: Donor successfully registered with verified account');
    const newDonorToken = regDonor.data.token;

    // Step 2: Register new NGO
    const ngoEmail = `ngo_${randomSuffix}@hopehaven.org`;
    const regNGO = await request(port, '/api/auth/register', {
      method: 'POST',
      body: {
        full_name: 'Hope Haven Coordinator',
        email: ngoEmail,
        password: 'Password@123',
        phone: '+1-555-9933',
        role: 'ngo',
        organization_name: 'Hope Haven Emergency Shelter',
        registration_number: `501C3-${randomSuffix}`,
        organization_type: 'Emergency Shelter & Pantry',
        address: '800 Howard Street',
        city: 'San Francisco'
      }
    });
    assert(regNGO.status === 201 && regNGO.data.user.account_status === 'pending_verification', 'Step 2: NGO registered with pending_verification status');
    const newNgoId = regNGO.data.user.id;
    const newOrgId = regNGO.data.user.organization.id;

    // Step 3: Admin logs in & verifies the NGO
    const adminLogin = await request(port, '/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@foodbridge.org', password: 'Password@123' }
    });
    assert(adminLogin.status === 200, 'Step 3a: Admin logs in successfully');
    const adminToken = adminLogin.data.token;

    const verifyNgoRes = await request(port, `/api/admin/organizations/${newOrgId}/verify`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { verification_status: 'verified' }
    });
    assert(verifyNgoRes.status === 200, 'Step 3b: Admin successfully verifies NGO credentials');

    // Step 4: Donor posts a new food donation
    const prepTime = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const deadlineTime = new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString().replace('T', ' ').slice(0, 19);
    const createDonationRes = await request(port, '/api/donations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${newDonorToken}` },
      body: {
        title: 'Freshly Prepared Roast Herb Chicken & Quinoa',
        description: 'Packed directly into commercial thermal carriers. Wholesome protein with organic quinoa.',
        category: 'Cooked meals',
        quantity: 40,
        unit: 'Servings',
        preparation_datetime: prepTime,
        storage_condition: 'Insulated warm',
        collection_deadline: deadlineTime,
        pickup_address: '500 Market Street, Receiving Bay 2, Gate Security Code 4022',
        city: 'San Francisco',
        safety_declaration: true
      }
    });
    assert(createDonationRes.status === 201 && createDonationRes.data.donationId, 'Step 4: Donor publishes surplus food donation');
    const donationId = createDonationRes.data.donationId;

    // Step 5: NGO logs in & discovers available donation
    const ngoLogin = await request(port, '/api/auth/login', {
      method: 'POST',
      body: { email: ngoEmail, password: 'Password@123' }
    });
    assert(ngoLogin.data.user.account_status === 'verified', 'Step 5a: Verified NGO account state confirmed');
    const verifiedNgoToken = ngoLogin.data.token;

    const browseRes = await request(port, `/api/donations/${donationId}`, {
      headers: { Authorization: `Bearer ${verifiedNgoToken}` }
    });
    assert(browseRes.status === 200 && browseRes.data.data.is_address_masked === true, 'Step 5b: NGO discovers donation; exact pickup address is properly masked for privacy');

    // Step 6: NGO requests the food donation
    const requestRes = await request(port, '/api/requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${verifiedNgoToken}` },
      body: {
        donation_id: donationId,
        requested_quantity: 40,
        message: 'Hope Haven serves 100 warm dinners tonight. Our van has thermal hot boxes ready.'
      }
    });
    assert(requestRes.status === 201 && requestRes.data.requestId, 'Step 6: Verified NGO submits food request');
    const requestId = requestRes.data.requestId;

    // Step 7: Duplicate request prevention test
    const dupRequestRes = await request(port, '/api/requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${verifiedNgoToken}` },
      body: { donation_id: donationId, requested_quantity: 40 }
    });
    assert(dupRequestRes.status === 409, 'Step 7: Platform prevents duplicate active requests by same NGO with 409 Conflict');

    // Step 8: Donor accepts request and coordinates pickup
    const scheduledPickupTime = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().replace('T', ' ').slice(0, 19);
    const acceptRes = await request(port, `/api/requests/${requestId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${newDonorToken}` },
      body: {
        status: 'accepted',
        scheduled_at: scheduledPickupTime,
        pickup_notes: 'Arrival scheduled. Ring loading dock bell on arrival.'
      }
    });
    assert(acceptRes.status === 200, 'Step 8: Donor accepts request and schedules pickup');

    // Step 9: Verify donation is reserved and pickup address unlocked for the NGO
    const approvedDonationView = await request(port, `/api/donations/${donationId}`, {
      headers: { Authorization: `Bearer ${verifiedNgoToken}` }
    });
    assert(
      approvedDonationView.data.data.status === 'reserved' &&
      approvedDonationView.data.data.is_address_masked === false &&
      approvedDonationView.data.data.pickup_address.includes('Security Code 4022'),
      'Step 9: Donation status is reserved and private address is securely unlocked for approved recipient'
    );

    // Step 10: NGO views pickup and confirms collection
    const reqDetails = await request(port, `/api/requests/${requestId}`, {
      headers: { Authorization: `Bearer ${verifiedNgoToken}` }
    });
    const pickupId = reqDetails.data.data.pickup.id;
    assert(pickupId, 'Step 10a: Pickup record successfully generated');

    const confirmCollectionRes = await request(port, `/api/pickups/${pickupId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${verifiedNgoToken}` },
      body: {
        status: 'completed',
        notes: 'Food inspected, temperature confirmed at 68°C. Safe handover completed.'
      }
    });
    assert(confirmCollectionRes.status === 200, 'Step 10b: Collection confirmed by authorized participant');

    // Step 11: Verify donation is marked completed
    const finalDonationView = await request(port, `/api/donations/${donationId}`);
    assert(finalDonationView.data.data.status === 'completed', 'Step 11: Food donation lifecycle is fully COMPLETED');

    // Step 12: Admin sees updated statistics
    const adminStats = await request(port, '/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(
      adminStats.status === 200 &&
      adminStats.data.stats.totalUsers >= 8 &&
      adminStats.data.stats.completedDonations >= 2,
      'Step 12: Platform admin console reflects updated user metrics and completed rescue statistics'
    );

    // Step 13: Verify notifications generated
    const donorNotifs = await request(port, '/api/notifications', {
      headers: { Authorization: `Bearer ${newDonorToken}` }
    });
    const ngoNotifs = await request(port, '/api/notifications', {
      headers: { Authorization: `Bearer ${verifiedNgoToken}` }
    });
    assert(donorNotifs.data.data.length > 0 && ngoNotifs.data.data.length > 0, 'Step 13: In-app notification alerts delivered to both Donor and NGO');

    console.log('\n======================================================');
    console.log(`  ALL ${passedTests}/${totalTests} TESTS PASSED SUCCESSFULLY!`);
    console.log('======================================================\n');

  } catch (err) {
    console.error('\nTest Suite encountered failure:', err);
    process.exit(1);
  } finally {
    server.close();
  }
}

runTestSuite();
