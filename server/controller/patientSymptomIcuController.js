const { analyzePatientSymptomCase } = require('../services/patientSymptomIcuService');

function postPatientSymptomIcu(req, res) {
  const symptoms = req.body?.symptoms || '';
  const payload = analyzePatientSymptomCase(symptoms);
  return res.status(200).json(payload);
}

module.exports = {
  postPatientSymptomIcu,
};
