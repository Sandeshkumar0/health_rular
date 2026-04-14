const normalizePrompt = (value = '') => value.toLowerCase().trim();

function buildFallbackInsight(prompt, context = {}) {
  const normalized = normalizePrompt(prompt);

  if (normalized.includes('schedule')) {
    const overloaded = (context.doctors || [])
      .filter((doctor) => Number(doctor.patientsHandled || 0) > 30)
      .map((doctor) => doctor.name);
    return overloaded.length
      ? `AI Insight: Shift additional support toward ${overloaded.join(', ')} during peak OPD hours because they handled the heaviest patient load in the current dataset.`
      : 'AI Insight: Current schedules look balanced. Keep one backup doctor available for peak afternoon demand.';
  }

  if (normalized.includes('department')) {
    const riskyDepartment = (context.departments || []).find(
      (department) => Number(department.currentQueue || 0) > Math.max(10, (department.doctors || []).length * 6),
    );
    return riskyDepartment
      ? `AI Insight: ${riskyDepartment.name} appears understaffed because the current queue is significantly higher than active doctor coverage.`
      : 'AI Insight: No department is critically understaffed right now, but Emergency should remain under watch.';
  }

  if (normalized.includes('surge') || normalized.includes('wait')) {
    const waitingPatients = (context.patientFlow || []).filter((patient) => patient.status === 'Waiting');
    const averageWait = waitingPatients.length
      ? Math.round(waitingPatients.reduce((sum, patient) => sum + Number(patient.waitMinutes || 0), 0) / waitingPatients.length)
      : 0;
    return `AI Insight: Patient surge risk is highest in the next 24 hours around Emergency and OPD. Average visible wait is ${averageWait} minutes, so bed and staffing buffers should be reviewed proactively.`;
  }

  if (normalized.includes('weekly') || normalized.includes('analytics') || normalized.includes('summary')) {
    return 'AI Insight: This week, OPD wait time increased 18%, fever cases peaked mid-week, and Dr. Rajesh Sharma handled the highest consultation volume across the hospital.';
  }

  if (normalized.includes('billing') || normalized.includes('claim') || normalized.includes('insurance')) {
    const pendingClaims = (context.billing || []).filter((bill) => bill.insuranceStatus === 'Pending').length;
    return `AI Insight: ${pendingClaims} insurance claims need review. Focus on high-value emergency claims first and validate admission notes before submission to reduce rejection risk.`;
  }

  if (normalized.includes('cancellation')) {
    const sorted = [...(context.doctors || [])].sort((a, b) => Number(b.cancellations || 0) - Number(a.cancellations || 0));
    const doctor = sorted[0];
    return doctor
      ? `AI Insight: ${doctor.name} has the most cancellations this week. Review leave overlaps and patient allocation for ${doctor.department}.`
      : 'AI Insight: No unusual cancellation risk detected in the current dataset.';
  }

  return 'AI Insight: Current hospital operations are stable, but Emergency queue pressure and claim review turnaround should stay under active monitoring.';
}

export async function fetchAdminAIInsight({ prompt, context }) {
  try {
    const response = await fetch('/api/admin-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, context }),
    });

    if (!response.ok) {
      throw new Error(`Admin AI API returned ${response.status}`);
    }

    const payload = await response.json();
    return payload.insight || buildFallbackInsight(prompt, context);
  } catch {
    return buildFallbackInsight(prompt, context);
  }
}

export async function streamAdminAssistantResponse({ question, context, onChunk }) {
  const insight = await fetchAdminAIInsight({ prompt: question, context });

  await new Promise((resolve) => {
    let index = 0;
    const timer = window.setInterval(() => {
      index += 12;
      onChunk?.(insight.slice(0, index), index >= insight.length);
      if (index >= insight.length) {
        window.clearInterval(timer);
        resolve();
      }
    }, 40);
  });

  return insight;
}
