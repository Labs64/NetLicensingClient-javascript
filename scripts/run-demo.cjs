// Runs the demo (docs/client-demo.js) against the NetLicensing demo account, with the package built in dist/.
// Exits with a non-zero code if a step fails or if something it created could not be deleted.
globalThis.NetLicensing = require('../dist/index.js');

const demo = require('../docs/client-demo.js');

demo().then(
  (ok) => process.exit(ok ? 0 : 1),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
