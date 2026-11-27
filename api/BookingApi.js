// =====================================================================
// BOOKING API CLIENT  (the "Page Object" of the API layer)
// Same idea as POM: tests never build raw HTTP calls - they call
// methods of this class.  Every method returns:
//   { status, headers, body, duration }
// so tests can validate status code, headers, body and response time.
// Endpoints come from testdata/api/apiData.json (data-driven).
// =====================================================================
import apiData from '../testdata/api/apiData.json';
import Logger from '../utilities/logger.js';

class BookingApi {
  /**
   * @param request  Playwright APIRequestContext (the `request` fixture,
   *                 or one made with playwright.request.newContext())
   */
  constructor(request, logger = new Logger('API')) {
    this.request = request;
    this.log = logger;
    this.ep = apiData.endpoints;
  }

  // Sends any request, measures time and parses JSON safely
  async send(method, url, options = {}) {
    this.log.step(`${method.toUpperCase()} ${url}${options.data ? ' | body: ' + JSON.stringify(options.data) : ''}`);
    const start = Date.now();
    const response = await this.request[method](url, options);
    const duration = Date.now() - start;

    const text = await response.text();
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      body = text; // some endpoints answer with plain text (e.g. "Created")
    }

    this.log.info(`<- ${response.status()} in ${duration} ms | ${typeof body === 'string' ? body : JSON.stringify(body)}`.slice(0, 600));
    return { status: response.status(), headers: response.headers(), body, duration };
  }

  // Auth cookie needed by PUT / PATCH / DELETE
  authHeader(token) {
    return { Cookie: `token=${token}` };
  }

  // ---------------- ENDPOINT METHODS ----------------
  createToken(credentials) {
    return this.send('post', this.ep.auth, { data: credentials });
  }

  getAllBookings(params) {
    return this.send('get', this.ep.booking, params ? { params } : {});
  }

  getBooking(id) {
    return this.send('get', `${this.ep.booking}/${id}`);
  }

  createBooking(payload) {
    return this.send('post', this.ep.booking, { data: payload });
  }

  updateBooking(id, payload, token) {
    return this.send('put', `${this.ep.booking}/${id}`, { data: payload, headers: this.authHeader(token) });
  }

  partialUpdateBooking(id, payload, token) {
    return this.send('patch', `${this.ep.booking}/${id}`, { data: payload, headers: this.authHeader(token) });
  }

  deleteBooking(id, token) {
    return this.send('delete', `${this.ep.booking}/${id}`, { headers: this.authHeader(token) });
  }
}

export default BookingApi;
