const { buildAdminInsight } = require('../services/adminAiService');

function postAdminAiInsight(req, res) {
  const { prompt, context = {} } = req.body || {};
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 2000) {
    return res.status(400).json({ error: 'Enter a prompt of up to 2000 characters' });
  }
  if (!context || typeof context !== 'object' || Array.isArray(context)) {
    return res.status(400).json({ error: 'Context must be an object' });
  }
  for (const key of ['doctors', 'departments', 'patientFlow', 'billing']) {
    const entries = context[key];
    if (entries !== undefined && (!Array.isArray(entries) || entries.some(
      (entry) => !entry || typeof entry !== 'object' || Array.isArray(entry)
    ))) {
      return res.status(400).json({ error: key + ' must be an array of objects' });
    }
  }
  return res.json({ insight: buildAdminInsight(prompt, context) });
}

module.exports = { postAdminAiInsight };
