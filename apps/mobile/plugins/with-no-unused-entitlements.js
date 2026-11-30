const { withEntitlementsPlist } = require('expo/config-plugins');

// Notifications are local only and v1 has no Sign in with Apple, but the plugins of the installed packages add both
// entitlements. Unused capabilities make signing stricter and App Review asks about them, so they are removed.
module.exports = function withNoUnusedEntitlements(config) {
  return withEntitlementsPlist(config, (cfg) => {
    delete cfg.modResults['aps-environment'];
    delete cfg.modResults['com.apple.developer.applesignin'];
    return cfg;
  });
};
