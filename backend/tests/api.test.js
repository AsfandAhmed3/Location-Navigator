process.env.USE_IN_MEMORY_DB = 'true';
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { connectDB, disconnectDB } = require('../src/config/db');
const app = require('../src/app');
const GPSRecord = require('../src/models/GPSRecord');
const Visit = require('../src/models/Visit');

let authToken = '';
let createdLinkId = '';
let createdUniqueId = '';
let createdVisitId = '';

test.before(async () => {
  process.env.USE_IN_MEMORY_DB = 'true';
  await connectDB();
});

test.after(async () => {
  await disconnectDB();
});

test('1. Initial setup status and one-time admin registration', async () => {
  const statusBefore = await request(app).get('/api/auth/setup-status');
  assert.equal(statusBefore.statusCode, 200);
  assert.equal(statusBefore.body.hasAdmin, false);

  const registerRes = await request(app).post('/api/auth/register').send({
    username: 'secadmin',
    email: 'admin@cyberlab.edu',
    password: 'StrongPassword123!',
  });
  assert.equal(registerRes.statusCode, 201);
  assert.ok(registerRes.body.token);
  authToken = registerRes.body.token;

  const statusAfter = await request(app).get('/api/auth/setup-status');
  assert.equal(statusAfter.body.hasAdmin, true);

  // Second registration must be blocked
  const secondRegister = await request(app).post('/api/auth/register').send({
    username: 'attacker',
    email: 'attacker@evil.com',
    password: 'Password123!',
  });
  assert.equal(secondRegister.statusCode, 403);
});

test('2. Admin login and protected route verification', async () => {
  const unauthRes = await request(app).get('/api/links');
  assert.equal(unauthRes.statusCode, 401);

  const loginRes = await request(app).post('/api/auth/login').send({
    identifier: 'secadmin',
    password: 'StrongPassword123!',
  });
  assert.equal(loginRes.statusCode, 200);
  assert.ok(loginRes.body.token);
  authToken = loginRes.body.token;

  const meRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(meRes.statusCode, 200);
  assert.equal(meRes.body.admin.username, 'secadmin');
});

test('3. Create tracking link and list links', async () => {
  const createRes = await request(app)
    .post('/api/links')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      campaignName: 'Cybersecurity Awareness Demo',
      description: 'Comparing IP vs GPS geolocation accuracy',
    });

  assert.equal(createRes.statusCode, 201);
  assert.ok(createRes.body.link.uniqueId);
  createdLinkId = createRes.body.link._id;
  createdUniqueId = createRes.body.link.uniqueId;

  const listRes = await request(app)
    .get('/api/links')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.links.length, 1);
});

test('4. Visitor opens tracking link and denies GPS (no GPSRecord created)', async () => {
  const visitRes = await request(app)
    .post(`/api/track/${createdUniqueId}/visit`)
    .set('User-Agent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1');

  assert.equal(visitRes.statusCode, 201);
  assert.equal(visitRes.body.active, true);
  assert.ok(visitRes.body.visitId);
  createdVisitId = visitRes.body.visitId;

  const denyRes = await request(app)
    .post(`/api/track/${createdUniqueId}/gps`)
    .send({
      visitId: createdVisitId,
      status: 'denied',
    });
  assert.equal(denyRes.statusCode, 200);
  assert.equal(denyRes.body.status, 'denied');

  const gpsCount = await GPSRecord.countDocuments({ visitId: createdVisitId });
  assert.equal(gpsCount, 0);
});

test('5. Visitor grants GPS permission (GPSRecord created)', async () => {
  const visitRes = await request(app).post(`/api/track/${createdUniqueId}/visit`);
  assert.equal(visitRes.statusCode, 201);
  const secondVisitId = visitRes.body.visitId;

  const grantRes = await request(app)
    .post(`/api/track/${createdUniqueId}/gps`)
    .send({
      visitId: secondVisitId,
      status: 'granted',
      latitude: 37.7749,
      longitude: -122.4194,
      accuracy: 14.5,
      timestamp: new Date().toISOString(),
    });

  assert.equal(grantRes.statusCode, 200);
  assert.equal(grantRes.body.status, 'granted');

  const gpsRecord = await GPSRecord.findOne({ visitId: secondVisitId });
  assert.ok(gpsRecord);
  assert.equal(gpsRecord.latitude, 37.7749);
  assert.equal(gpsRecord.longitude, -122.4194);
  assert.equal(gpsRecord.accuracy, 14.5);
});

test('6. Disabling link blocks new visits', async () => {
  const patchRes = await request(app)
    .patch(`/api/links/${createdLinkId}/status`)
    .set('Authorization', `Bearer ${authToken}`)
    .send({ status: 'disabled' });
  assert.equal(patchRes.statusCode, 200);
  assert.equal(patchRes.body.link.status, 'disabled');

  const visitRes = await request(app).post(`/api/track/${createdUniqueId}/visit`);
  assert.equal(visitRes.statusCode, 410);
  assert.equal(visitRes.body.active, false);
});

test('7. Analytics, visits, GPS records, and deletion controls', async () => {
  const overviewRes = await request(app)
    .get('/api/analytics/overview')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(overviewRes.statusCode, 200);
  assert.equal(overviewRes.body.stats.totalVisits, 2);
  assert.equal(overviewRes.body.stats.gpsGranted, 1);
  assert.equal(overviewRes.body.stats.gpsDenied, 1);

  const chartsRes = await request(app)
    .get('/api/analytics/charts')
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(chartsRes.statusCode, 200);
  assert.ok(Array.isArray(chartsRes.body.visitTimeline));

  const delRes = await request(app)
    .delete(`/api/visits/${createdVisitId}`)
    .set('Authorization', `Bearer ${authToken}`);
  assert.equal(delRes.statusCode, 200);

  const remaining = await Visit.countDocuments();
  assert.equal(remaining, 1);
});
