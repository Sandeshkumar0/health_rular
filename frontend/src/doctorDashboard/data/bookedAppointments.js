export function getBookedAppointments(profiles) {
  return profiles.flatMap((profile) =>
    profile.appointments
      .filter((appointment) => appointment.appointmentDate || Number(appointment.id) >= 1e12)
      .map((appointment) => ({
        ...appointment,
        profileId: profile.id,
        patientName: profile.patient.name,
        time: [appointment.appointmentDate, appointment.time].filter(Boolean).join(' '),
        problem: appointment.reason || 'General consultation',
        severity: appointment.severity || 'Unclassified',
      })),
  );
}

export function getBookedPatient(profiles, appointmentId) {
  const appointment = getBookedAppointments(profiles).find((item) => String(item.id) === appointmentId);
  if (!appointment || appointment.status !== 'accepted') return null;

  const profile = profiles.find((item) => item.id === appointment.profileId);
  const vital = profile.vitalsHistory[0];
  const lastRecord = profile.records[0];
  return {
    ...profile.patient,
    id: appointmentId,
    profileId: profile.id,
    problem: appointment.problem,
    chatbotSummary: profile.chatbotSummary.summaryText || 'No chatbot summary available.',
    severity: appointment.severity,
    reports: profile.labReports,
    vitals: {
      bmi: vital?.bmi ?? '—',
      bloodPressure: vital ? vital.sbp + '/' + vital.dbp : '—',
      heartRate: vital?.hr ?? '—',
      temperature: vital?.temp ?? '—',
      spo2: vital?.spo2 ?? '—',
    },
    history: {
      issue: lastRecord?.diagnosis || 'No diagnosis on file',
      medicines: lastRecord?.medicines || 'No medicines on file',
      lastVisit: lastRecord?.date || 'No visit on file',
    },
  };
}
