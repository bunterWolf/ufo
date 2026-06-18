// Proxyquire uses require.resolve(__filename) at init time, which breaks in a
// webpack renderer bundle because __filename points to the bundle output file.
// This stub skips the stubs injection and returns the target module directly.
//
// IMPORTANT: require(modulePath) with a variable string cannot be statically
// analyzed by webpack — it becomes an empty context that throws at runtime.
// Any module loaded via proxyquire must be explicitly listed here so webpack
// can see the static require string and include it in the bundle.
//
// Currently used by: graceful-ncp → proxyquire('ncp', { fs: graceful-fs })
const knownModules = {
  ncp: require('ncp'),
};

module.exports = function proxyquire(modulePath) {
  if (Object.prototype.hasOwnProperty.call(knownModules, modulePath)) {
    return knownModules[modulePath];
  }
  // Fallback: warn loudly so missing modules are caught early in development.
  throw new Error(
    `proxyquire-stub: '${modulePath}' was not pre-bundled. ` +
    `Add require('${modulePath}') to the knownModules map in src/proxyquire-stub.js.`
  );
};
