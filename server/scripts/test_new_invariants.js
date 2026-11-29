const axios = require('axios');

const API = 'http://localhost:5000/api';

async function testInvariants() {
  console.log('Testing campusEvents updated invariants...\n');

  // 1. Login as Student
  const studentLogin = await axios.post(`${API}/auth/login`, {
    email: 'student@bmsit.in',
    password: 'Ketan@2007'
  });
  const studentToken = studentLogin.data.token;
  console.log('✓ Student logged in:', studentLogin.data.user.full_name);

  // 2. Test Cancellation Block after attending event
  try {
    await axios.delete(`${API}/registrations/1`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    console.log('1. Cancellation Invariant: ✗ FAIL (allowed cancellation of attended registration)');
  } catch (err) {
    if (err.response?.status === 400 && err.response?.data?.message.includes('already attended')) {
      console.log('1. Cancellation Invariant: ✓ PASS (' + err.response.data.message + ')');
    } else {
      console.log('1. Cancellation Invariant: ✗ UNEXPECTED RESPONSE:', err.response?.data || err.message);
    }
  }

  // 3. Login as Coordinator
  const coordLogin = await axios.post(`${API}/auth/login`, {
    email: '25ug1bycs0839@bmsit.in',
    password: 'Ketan@2007'
  });
  const coordToken = coordLogin.data.token;
  console.log('✓ Coordinator logged in:', coordLogin.data.user.full_name);

  // 4. Test Attendance Date Invariant (Event 1 is Dec 15, 2026 - future date)
  try {
    await axios.post(`${API}/attendance/manual`, {
      registration_id: 1,
      status: 'PRESENT'
    }, {
      headers: { Authorization: `Bearer ${coordToken}` }
    });
    console.log('2. Event Date Invariant: ✗ FAIL (allowed attendance on non-event date)');
  } catch (err) {
    if (err.response?.status === 400 && (err.response?.data?.message.includes('before the event date') || err.response?.data?.message.includes('only be marked on the date'))) {
      console.log('2. Event Date Invariant: ✓ PASS (' + err.response.data.message + ')');
    } else {
      console.log('2. Event Date Invariant: ✗ UNEXPECTED RESPONSE:', err.response?.data || err.message);
    }
  }

  // 5. Test Public Certificate Verification API
  try {
    const certRes = await axios.get(`${API}/certificates/verify/CAMPUS-2026-E1-99E75791`);
    if (certRes.data.success && certRes.data.valid) {
      console.log('3. Public Certificate Verification: ✓ PASS');
      console.log('   Recipient:', certRes.data.data.studentName, '(', certRes.data.data.studentUsn, ')');
      console.log('   Event:', certRes.data.data.eventTitle);
      console.log('   Institution:', certRes.data.data.institution);
    } else {
      console.log('3. Public Certificate Verification: ✗ FAIL');
    }
  } catch (err) {
    console.log('3. Public Certificate Verification: ✗ ERROR:', err.response?.data || err.message);
  }
}

testInvariants();
