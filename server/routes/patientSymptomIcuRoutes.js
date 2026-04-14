const express = require('express');
const { postPatientSymptomIcu } = require('../controller/patientSymptomIcuController');

const router = express.Router();

router.post('/patient-symptom-icu', postPatientSymptomIcu);

module.exports = router;
