const { withEntitlementsPlist } = require('expo/config-plugins');

// Notifications are local only, but the notifications plugin adds the push entitlement. Unused capabilities make
// signing stricter and App Review asks about them, so it is removed. Sign in with Apple ships in 1.1.0 (T37), so its
// entitlement stays.
module.exports = function withNoUnusedEntitlements(config) {
  return withEntitlementsPlist(config, (cfg) => {
    delete cfg.modResults['aps-environment'];
    return cfg;
  });
};
