/**
 * A process whose every outbound fetch fails, the way a sandbox with no egress
 * policy behaves.
 *
 * Loaded with `node --import` ahead of a guard script so a test can put that
 * script in front of a blocked network without a test machine ever needing
 * one, and without the script growing a "pretend the network is down" switch.
 * The failure it produces is the one `probeControl` already handles: the
 * control host cannot be reached, so nothing below it is a measurement.
 */
globalThis.fetch = async () => {
  throw new TypeError('fetch failed (test fixture: no outbound network)');
};
