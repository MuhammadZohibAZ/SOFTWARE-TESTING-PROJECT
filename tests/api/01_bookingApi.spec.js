// =====================================================================
// SUITE: RESTFUL-BOOKER API  (Playwright APIRequestContext)
//   TC_API_01  POST   /auth          valid credentials -> token
//   TC_API_02  POST   /auth          invalid credentials -> "Bad credentials"
//   TC_API_03  POST   /booking       create booking
//   TC_API_04  GET    /booking/:id   read booking + find it by name filter
//   TC_API_05  PUT    /booking/:id   full update (needs token)
//   TC_API_06  PATCH  /booking/:id   partial update (needs token)
//   TC_API_07  DELETE /booking/:id   delete, then GET returns 404
//
// Validates: status codes, response body, JSON schema, headers and
// response time. All endpoints/payloads/expected values come from
// testdata/api/apiData.json  (data-driven).
//
// The tests form a CRUD chain (create -> read -> update -> delete), so
// the suite runs in SERIAL mode and shares token + bookingId.
// =====================================================================
import { test, expect } from '../../fixtures/baseTest.js';
import * as allure from 'allure-js-commons';
import BookingApi from '../../api/BookingApi.js';
import Logger from '../../utilities/logger.js';
import ENV from '../../config/env.config.js';
import { validateSchema } from '../../utilities/schemaValidator.js';
import apiData from '../../testdata/api/apiData.json';
import tokenSchema from '../../testdata/schemas/token.schema.json';
import bookingSchema from '../../testdata/schemas/booking.schema.json';
import createResponseSchema from '../../testdata/schemas/createBookingResponse.schema.json';
import bookingListSchema from '../../testdata/schemas/bookingList.schema.json';

const S = apiData.expectedStatus;

// Re-usable assertion helpers for every response
function expectJsonHeaders(res) {
  expect(res.headers['content-type']).toContain(apiData.expectedContentType);
}
function expectFast(res) {
  expect(res.duration, `response time ${res.duration} ms`).toBeLessThan(apiData.maxResponseTimeMs);
}
function expectSchema(schema, body) {
  const result = validateSchema(schema, body);
  expect(result.errors, 'JSON schema errors').toEqual([]);
  expect(result.valid).toBe(true);
}

test.describe('Booking API - CRUD', () => {
  test.describe.configure({ mode: 'serial' });

  let apiContext; // our own request context (created in beforeAll)
  let token;
  let bookingId;

  // ---------- SETUP: API context + auth token ----------
  test.beforeAll(async ({ playwright }) => {
    apiContext = await playwright.request.newContext({
      baseURL: ENV.apiBaseUrl,
      extraHTTPHeaders: { Accept: 'application/json', 'Content-Type': 'application/json' },
    });
    const api = new BookingApi(apiContext, new Logger('API beforeAll'));
    const res = await api.createToken(apiData.auth.valid);
    token = res.body.token;
  });

  test.beforeEach(async () => {
    await allure.epic('Restful-Booker - API');
    await allure.feature('Booking API');
  });

  // ---------- TEARDOWN: remove test data + close context ----------
  test.afterAll(async () => {
    if (bookingId && token) {
      // safety net - if DELETE test failed, clean up the booking we created
      await new BookingApi(apiContext, new Logger('API afterAll')).deleteBooking(bookingId, token);
    }
    await apiContext?.dispose();
  });

  test('TC_API_01 - POST /auth with valid credentials returns token', { tag: ['@api', '@smoke'] }, async ({ bookingApi }) => {
    await allure.story('Authentication');
    await allure.severity('blocker');

    const res = await bookingApi.createToken(apiData.auth.valid);

    expect(res.status).toBe(S.ok);
    expectSchema(tokenSchema, res.body);
    expectJsonHeaders(res);
    expectFast(res);
  });

  test('TC_API_02 - POST /auth with invalid credentials is rejected', { tag: ['@api', '@negative'] }, async ({ bookingApi }) => {
    await allure.story('Authentication');
    await allure.severity('critical');

    const res = await bookingApi.createToken(apiData.auth.invalid);

    // NOTE: Restful-Booker returns 200 (not 401) for bad credentials -
    // a known API design defect. We validate the body instead.
    expect(res.status).toBe(S.ok);
    expect(res.body.reason).toBe(apiData.auth.invalidReason);
    expect(res.body.token).toBeUndefined();
    expectFast(res);
  });

  test('TC_API_03 - POST /booking creates a booking', { tag: ['@api', '@smoke'] }, async ({ bookingApi }) => {
    await allure.story('Create booking');
    await allure.severity('blocker');
    const payload = apiData.createBooking;
    await allure.parameter('payload', JSON.stringify(payload));

    const res = await bookingApi.createBooking(payload);

    expect(res.status).toBe(S.ok);
    expectSchema(createResponseSchema, res.body);
    expect(res.body.booking).toEqual(payload); // server stored exactly what we sent
    expectJsonHeaders(res);
    expectFast(res);

    bookingId = res.body.bookingid; // shared with next tests
    await allure.parameter('bookingId', String(bookingId));
  });

  test('TC_API_04 - GET /booking/:id and filter by name return the booking', { tag: ['@api', '@smoke'] }, async ({ bookingApi }) => {
    await allure.story('Read booking');
    await allure.severity('critical');
    expect(bookingId, 'booking created in TC_API_03').toBeTruthy();

    const res = await bookingApi.getBooking(bookingId);
    expect(res.status).toBe(S.ok);
    expectSchema(bookingSchema, res.body);
    expect(res.body).toEqual(apiData.createBooking);
    expectJsonHeaders(res);
    expectFast(res);

    const list = await bookingApi.getAllBookings({
      firstname: apiData.createBooking.firstname,
      lastname: apiData.createBooking.lastname,
    });
    expect(list.status).toBe(S.ok);
    expectSchema(bookingListSchema, list.body);
    expect(list.body.map((b) => b.bookingid)).toContain(bookingId);
  });

  test('TC_API_05 - PUT /booking/:id fully updates the booking', { tag: ['@api'] }, async ({ bookingApi }) => {
    await allure.story('Update booking');
    await allure.severity('critical');
    const payload = apiData.updateBooking;

    const res = await bookingApi.updateBooking(bookingId, payload, token);

    expect(res.status).toBe(S.ok);
    expectSchema(bookingSchema, res.body);
    expect(res.body).toEqual(payload);
    expectJsonHeaders(res);
    expectFast(res);
  });

  test('TC_API_06 - PATCH /booking/:id partially updates the booking', { tag: ['@api'] }, async ({ bookingApi }) => {
    await allure.story('Update booking');
    await allure.severity('normal');
    const patch = apiData.patchBooking;

    const res = await bookingApi.partialUpdateBooking(bookingId, patch, token);

    expect(res.status).toBe(S.ok);
    expectSchema(bookingSchema, res.body);
    // patched fields changed ...
    expect(res.body.totalprice).toBe(patch.totalprice);
    expect(res.body.additionalneeds).toBe(patch.additionalneeds);
    // ... untouched fields kept the PUT values
    expect(res.body.lastname).toBe(apiData.updateBooking.lastname);
    expect(res.body.bookingdates).toEqual(apiData.updateBooking.bookingdates);
    expectFast(res);
  });

  test('TC_API_07 - DELETE /booking/:id removes the booking', { tag: ['@api', '@smoke'] }, async ({ bookingApi }) => {
    await allure.story('Delete booking');
    await allure.severity('critical');

    const res = await bookingApi.deleteBooking(bookingId, token);
    expect(res.status).toBe(S.deleted); // Restful-Booker answers 201 "Created"
    expectFast(res);

    const after = await bookingApi.getBooking(bookingId);
    expect(after.status).toBe(S.notFound);

    bookingId = undefined; // nothing left to clean in afterAll
  });
});
