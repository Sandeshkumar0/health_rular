function normalizePrompt(value = '') {
  return String(value).toLowerCase().trim();
}

function buildAdminInsight(prompt = '', context = {}) {
  const normalized = normalizePrompt(prompt);

  if (normalized.includes('schedule')) {
    const doctors = Array.isArray(context.doctors) ? context.doctors : [];
    const overloaded = doctors.filter((doctor) => Number(doctor.patientsHandled || 0) > 30).map((doctor) => doctor.name);
    return overloaded.length
      ? `AI Insight: Rebalance OPD schedules and add backup support for ${overloaded.join(', ')} during peak load windows.`
      : 'AI Insight: Current doctor schedules look balanced. Keep one flex shift ready for OPD spikes.';
  }

  if (normalized.includes('department')) {
    const departments = Array.isArray(context.departments) ? context.departments : [];
    const riskyDepartment = departments.find((department) => Number(department.currentQueue || 0) > 12);
    return riskyDepartment
      ? `AI Insight: ${riskyDepartment.name} is at staffing risk because the patient queue is outpacing currently assigned doctors.`
      : 'AI Insight: Department staffing is stable in the current snapshot.';
  }

  if (normalized.includes('billing') || normalized.includes('claim')) {
    return 'AI Insight: Review pending emergency claims first and validate admission notes to reduce avoidable rejections.';
  }

  if (normalized.includes('weekly') || normalized.includes('analytics')) {
    return 'AI Insight: This week, OPD wait times increased 18%, fever cases spiked mid-week, and Dr. Rajesh Sharma handled the most consultations.';
  }

  return 'AI Insight: Hospital operations are stable overall, but Emergency queue pressure should stay under watch.';
}

module.exports = {
  buildAdminInsight,
};
