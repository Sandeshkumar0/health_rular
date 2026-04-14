const { buildAdminInsight } = require('../services/adminAiService');

function postAdminAiInsight(req, res) {
  const prompt = req.body?.prompt || '';
  const context = req.body?.context || {};
  const insight = buildAdminInsight(prompt, context);
  return res.status(200).json({ insight });
}

module.exports = {
  postAdminAiInsight,
};
