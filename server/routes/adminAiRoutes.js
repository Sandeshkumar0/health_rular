const express = require('express');
const { postAdminAiInsight } = require('../controller/adminAiController');

const router = express.Router();

router.post('/admin-ai', postAdminAiInsight);

module.exports = router;
