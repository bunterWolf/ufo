// Proxyquire uses require.resolve(__filename) at init time, which breaks in a
// webpack renderer bundle because __filename points to the bundle output file.
// This stub skips the stubs injection and simply requires the target module.
// graceful-ncp uses this to inject graceful-fs into ncp; without it ncp uses
// the regular fs, which is fine for this app's file-copy use cases.
module.exports = function proxyquire(modulePath) {
  return require(modulePath);
};
