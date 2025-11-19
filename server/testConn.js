
const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.dburl;
if (!uri) {
  console.error('ERROR: server/.env does not set dburl');
  process.exit(2);
}

console.log('Attempting to connect to MongoDB using URI from server/.env');
console.log('URI (masked):', uri.replace(/(mongodb\+srv:\/\/)([^:]+):([^@]+)@/, '$1$2:***@'));

mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('OK: Connected to MongoDB');
    return mongoose.connection.close();
  })
  .then(() => process.exit(0))
  .catch(err => {
    console.error('CONNECT ERROR:');
    console.error(err && err.message ? err.message : err);
    // If it's an SRV/DNS issue, show a hint
    if (err && err.message && err.message.includes('querySrv')) {
      console.error('\nHINT: This looks like an SRV DNS lookup failure (querySrv).');
      console.error(' - Check your network/DNS and that your machine can resolve Atlas SRV records.');
      console.error(' - If you are behind a VPN/firewall, try disabling it for testing or add a system DNS like 1.1.1.1');
      console.error(' - Alternatively test with a standard (non-srv) connection string or a local MongoDB.');
    }
    process.exit(1);
  });
