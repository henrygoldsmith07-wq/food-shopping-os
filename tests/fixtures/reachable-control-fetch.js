/**
 * The network a guard script sees when this machine can reach the web but the
 * shops do not answer.
 *
 * The control host and the model catalogue reply from canned bodies; every
 * other request fails at once, so the retailer sweep costs no real network and
 * no real waiting. That is the shape of the condition the scraper check has to
 * report honestly: the connection is fine, so the run must not claim the
 * network is blocked — it has to judge the shops and the model fallback on
 * their own merits.
 */
const CONTROL_URL = 'https://example.com/';

globalThis.fetch = async (input) => {
  const url = String(typeof input === 'string' ? input : input?.url ?? input);
  if (url === CONTROL_URL) {
    return new Response('<html><body>Example Domain</body></html>', {
      status: 200,
      headers: { 'content-type': 'text/html' },
    });
  }
  if (url.endsWith('/models')) {
    return Response.json({ data: [{ id: 'meta/llama-3.3-70b-instruct' }] });
  }
  throw new TypeError('fetch failed (test fixture: shop unreachable)');
};
