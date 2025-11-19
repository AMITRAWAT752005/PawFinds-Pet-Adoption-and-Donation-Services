const express = require('express');
const router = express.Router();
const { getCredentials, sendTestEmail } = require('../Controller/AdminController');

router.get('/credentials', getCredentials);
router.post('/test-email', sendTestEmail);

module.exports = router;
