const { analyzePatientSymptomCase } = require('../services/patientSymptomIcuService');

function postPatientSymptomIcu(req, res) {
  const symptoms = req.body?.symptoms;
  if (typeof symptoms !== 'string' || !symptoms.trim() || symptoms.length > 2000) {
    return res.status(400).json({ error: 'Enter a demo symptom description of up to 2000 characters' });
  }
  return res.json(analyzePatientSymptomCase(symptoms.trim()));
}

module.exports = { postPatientSymptomIcu };
