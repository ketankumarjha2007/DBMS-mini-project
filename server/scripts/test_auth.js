const axios = require('axios');

const API = 'http://localhost:5000/api';

async function testAll() {
  console.log('Testing campusEvents API...\n');

  // Test 1: Health Check
  try {
    const health = await axios.get(`${API}/health`);
    console.log('1. Health Check:', health.data.status === 'OK' ? '✓ PASS' : '✗ FAIL');
  } catch (e) {
    console.error('1. Health Check Error:', e.message);
  }

  // Test 2: Admin Login
  try {
    const adminRes = await axios.post(`${API}/auth/login`, {
      email: 'ketankumarjha70@gmail.com',
      password: 'Ketan@2007'
    });
    console.log('2. Admin Login:', adminRes.data.success && adminRes.data.user.role === 'admin' ? `✓ PASS (${adminRes.data.user.full_name} as ${adminRes.data.user.role})` : '✗ FAIL');
  } catch (e) {
    console.error('2. Admin Login Error:', e.response?.data || e.message);
  }

  // Test 3: Coordinator Login
  try {
    const coordRes = await axios.post(`${API}/auth/login`, {
      email: '25ug1bycs0839@bmsit.in',
      password: 'Ketan@2007'
    });
    console.log('3. Coordinator Login:', coordRes.data.success && coordRes.data.user.role === 'coordinator' ? `✓ PASS (${coordRes.data.user.full_name} as ${coordRes.data.user.role})` : '✗ FAIL');
  } catch (e) {
    console.error('3. Coordinator Login Error:', e.response?.data || e.message);
  }

  // Test 4: Student Login
  try {
    const studentRes = await axios.post(`${API}/auth/login`, {
      email: 'student@bmsit.in',
      password: 'Ketan@2007'
    });
    console.log('4. Student Login:', studentRes.data.success && studentRes.data.user.role === 'student' ? `✓ PASS (${studentRes.data.user.full_name}, USN: ${studentRes.data.user.usn})` : '✗ FAIL');
  } catch (e) {
    console.error('4. Student Login Error:', e.response?.data || e.message);
  }

  // Test 5: Verify Admin Registration Block
  try {
    await axios.post(`${API}/auth/register`, {
      email: 'fakeadmin@test.com',
      password: 'Password@123',
      full_name: 'Fake Admin',
      role: 'admin'
    });
    console.log('5. Admin Registration Block: ✗ FAIL (allowed admin registration)');
  } catch (e) {
    if (e.response?.status === 403) {
      console.log('5. Admin Registration Block: ✓ PASS (HTTP 403 Forbidden correctly returned)');
    } else {
      console.log('5. Admin Registration Block Error:', e.message);
    }
  }

  // Test 6: Clubs List
  try {
    const clubsRes = await axios.get(`${API}/clubs`);
    console.log(`6. Clubs in System: ✓ PASS (${clubsRes.data.clubs?.length || 0} club(s) found)`);
    if (clubsRes.data.clubs) {
      clubsRes.data.clubs.forEach(c => console.log(`   - [${c.club_code}] ${c.club_name}`));
    }
  } catch (e) {
    console.error('6. Clubs API Error:', e.response?.data || e.message);
  }
}

testAll();
