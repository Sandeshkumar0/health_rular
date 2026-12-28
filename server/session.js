const express = require('express');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const router = express.Router();
const directory = process.env.DEMO_DATA_DIR || path.join(__dirname, 'data');

router.get('/', (req, res) => {
  const id = req.headers.cookie?.match(/(?:^|; )mesys=([a-f0-9-]{36})(?:;|$)/)?.[1];
  res.set('Cache-Control', 'no-store');
  const file = id && path.join(directory, id + '.json');
  if (file && fs.existsSync(file)) return res.sendFile(file);
  res.cookie('mesys', randomUUID(), {
    httpOnly: true, sameSite: 'strict', maxAge: 30 * 86400000, path: '/api/session',
  });
  res.json(null);
});

router.put('/', express.json({ limit: '6mb' }), (req, res) => {
  const id = req.headers.cookie?.match(/(?:^|; )mesys=([a-f0-9-]{36})(?:;|$)/)?.[1];
  if (!id) return res.sendStatus(401);
  if (!Array.isArray(req.body?.patientProfiles)) return res.sendStatus(400);
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const temporary = path.join(directory, randomUUID() + '.tmp');
  fs.writeFileSync(temporary, JSON.stringify(req.body), { mode: 0o600 });
  fs.renameSync(temporary, path.join(directory, id + '.json'));
  res.sendStatus(204);
});

module.exports = router;
