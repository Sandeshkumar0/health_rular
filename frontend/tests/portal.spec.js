import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const patientName = 'Sample Rural Patient';

async function register(page, name = patientName) {
  await page.goto('/register');
  await page.getByLabel('Patient name').fill(name);
  await page.getByLabel('Town or village').fill('Sample Village');
  await page.getByLabel('Age', { exact: true }).fill('44');
  await page.getByRole('button', { name: 'Create demo profile' }).click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
}

async function openPatientTab(page, name) {
  await page.getByRole('button', { name, exact: true }).first().click();
}

test.beforeEach(async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, (route) => route.abort());
});

test('patient portal creates, reopens, and navigates a fresh profile', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Signup', exact: true }).click();
  await page.getByRole('link', { name: 'Register a demo patient' }).click();
  await expect(page).toHaveURL(/\/register$/);
  await register(page);

  for (const [tab, heading] of [
    ['ICD + ICU', /ICD|ICU/i],
    ['Pharmacies', 'Pharmacies'],
    ['Records', 'Medical Records'],
    ['Vitals', 'Patient Vitals'],
    ['Appointments', 'Appointments'],
    ['Reports', 'Health Reports'],
  ]) {
    await openPatientTab(page, tab);
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible();
    if (tab === 'ICD + ICU') {
      await expect(page.getByText('Awaiting doctor ICD sync')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Predict Insurance Claim' })).toBeDisabled();
    }
  }

  await page.goto('/');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await page.getByRole('tab', { name: 'Patient' }).click();
  await page.getByRole('button', { name: `Open ${patientName}` }).click();
  await expect(page.getByRole('heading', { name: patientName })).toBeVisible();
  expect(errors).toEqual([]);
});

test('patient vitals persist and stay with the selected profile', async ({ page }) => {
  await register(page);
  await openPatientTab(page, 'Vitals');
  await expect(page.getByText('No vitals recorded yet.')).toBeVisible();
  await page.getByRole('button', { name: 'Save Vitals' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter all vitals');
  for (const [label, value] of [
    ['Height (cm)', '172'],
    ['Weight (kg)', '75'],
    [/Heart Rate/, '86'],
    ['Systolic BP', '121'],
    ['Diastolic BP', '79'],
    ['Temperature (F)', '98.4'],
    ['SpO2 (%)', '98'],
  ]) {
    await page.getByLabel(label).fill(value);
  }
  await page.getByRole('button', { name: 'Save Vitals' }).click();
  await expect(page.getByText('Vitals saved successfully')).toBeVisible();
  await page.reload();
  await openPatientTab(page, 'Vitals');
  await expect(page.getByRole('cell', { name: '86 bpm' })).toBeVisible();
  await register(page, 'Second Sample Patient');
  await openPatientTab(page, 'Vitals');
  await expect(page.getByRole('cell', { name: '86 bpm' })).toHaveCount(0);
});

test('doctor can accept a patient booking and route a prescription to pharmacy', async ({ page }) => {
  await register(page);
  await openPatientTab(page, 'Appointments');
  await page.getByRole('button', { name: 'Book New' }).click();
  await page.getByPlaceholder(/chest pain, stomach ache/).fill('routine follow-up');
  await page.getByRole('button', { name: 'Run AI Triage' }).click();
  await expect(page.getByText('Smart Triage Result')).toBeVisible();
  const tomorrow = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 10);
  await page.locator('input[type=date]').fill(tomorrow);
  await page.locator('select').selectOption('10:00 AM');
  await page.getByRole('button', { name: 'Confirm Appointment' }).click();
  await expect(page.getByText('Appointment booked successfully', { exact: true })).toBeVisible();

  await register(page, 'Unrelated Demo Profile');
  await page.goto('/doctor/appointments');
  const request = page.locator('article').filter({ hasText: patientName });
  await request.getByRole('button', { name: 'Accept' }).click();
  await expect(page.getByText(patientName, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start Consultation' }).click();
  await page.getByPlaceholder('Enter diagnosis').fill('Sample follow-up');
  await page.getByRole('button', { name: 'Save Draft' }).click();
  await expect(page.getByText('Draft saved successfully.')).toBeVisible();
  await page.reload();
  await expect(page.getByPlaceholder('Enter diagnosis')).toHaveValue('Sample follow-up');
  await page.getByPlaceholder('e.g. Aspirin 75mg').fill('Paracetamol 500mg');
  await page.getByRole('button', { name: 'Save & Send' }).click();
  await expect(page.getByText('Prescription saved and sent.', { exact: true })).toBeVisible();

  await page.goto('/patient');
  await openPatientTab(page, 'Records');
  await page.getByRole('button', { name: 'Prescriptions', exact: true }).click();
  await expect(page.getByText('No prescriptions yet')).toBeVisible();

  await page.goto('/doctor/prescriptions');
  await expect(page.getByText(patientName, { exact: true })).toBeVisible();
  await page.goto('/pharmacy');
  const pharmacyRequest = page.locator('article').filter({ hasText: patientName });
  await expect(pharmacyRequest.getByText('Paracetamol 500mg', { exact: true })).toBeVisible();

  await page.goto('/');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await page.getByRole('tab', { name: 'Patient' }).click();
  await page.getByRole('button', { name: `Open ${patientName}` }).click();
  await openPatientTab(page, 'Appointments');
  await expect(page.getByText('Confirmed', { exact: true })).toBeVisible();
  await openPatientTab(page, 'Records');
  await page.getByRole('button', { name: 'Prescriptions', exact: true }).click();
  await expect(page.getByText('Sample follow-up', { exact: true })).toBeVisible();
  const download = page.waitForEvent('download', { timeout: 10000 });
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const file = await readFile(await (await download).path());
  expect(file.subarray(0, 4).toString()).toBe('%PDF');
});

test('a lab report keeps its original bytes and extension after a reload', async ({ page }) => {
  await register(page);
  await openPatientTab(page, 'Records');
  await page.getByRole('button', { name: 'Lab Reports', exact: true }).click();
  await page.getByLabel('Report Name').fill('Sample radiograph');
  const original = Buffer.from('synthetic DICOM test fixture');
  await page.getByLabel('Choose lab report').setInputFiles({
    name: 'sample.dcm',
    mimeType: 'application/dicom',
    buffer: original,
  });
  await expect(page.getByRole('heading', { name: 'Sample radiograph' })).toBeVisible();

  await page.reload();
  await openPatientTab(page, 'Records');
  await page.getByRole('button', { name: 'Lab Reports', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sample radiograph' })).toBeVisible();
  const download = page.waitForEvent('download', { timeout: 10000 });
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const report = await download;
  expect(report.suggestedFilename()).toBe('sample.dcm');
  expect(await readFile(await report.path())).toEqual(original);
});

test('doctor dashboard, ICU, and invalid case routes render', async ({ page }) => {
  await page.goto('/doctor');
  await expect(page.getByRole('heading', { name: 'Doctor Dashboard' })).toBeVisible();
  await page.goto('/doctor/icu-monitoring');
  await expect(page.getByRole('heading', { name: /ICU/i }).first()).toBeVisible();
  await page.goto('/doctor/patient/unknown-fixture');
  await expect(page.getByRole('heading', { name: 'Patient case unavailable' })).toBeVisible();
});

test('pharmacy stock edits and request decisions survive navigation', async ({ page }) => {
  await page.goto('/pharmacy');
  await page.getByRole('button', { name: 'Inventory', exact: true }).click();
  await page.getByPlaceholder('e.g. Amoxicillin 500mg').fill('Test Stock Item');
  await page.getByRole('button', { name: 'Save Medicine' }).click();
  await expect(page.getByText('Test Stock Item', { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Inventory', exact: true }).click();
  await expect(page.getByText('Test Stock Item', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Requests', exact: true }).click();
  await page.getByRole('button', { name: 'Generate Dummy Request' }).click();
  await page.getByRole('button', { name: 'Accept', exact: true }).first().click();
  await page.getByRole('button', { name: 'History', exact: true }).click();
  await expect(page.getByText('accepted', { exact: true }).first()).toBeVisible();
});

test('admin opens each section and gets an assistant response from the demo API', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/admin');
  for (const name of ['Patients', 'Doctors', 'Pharmacies', 'Reports', 'Alerts', 'Settings', 'Operations + AI']) {
    await page.getByRole('button', { name, exact: true }).first().click();
  }
  await page.getByRole('button', { name: 'AI Assistant', exact: true }).click();
  const response = page.waitForResponse((item) => item.url().endsWith('/api/admin-ai') && item.request().method() === 'POST');
  await page.getByRole('button', { name: 'Which department needs more staff?' }).click();
  expect((await response).ok()).toBeTruthy();
  await expect(page.locator('.admin-ext-assistant-response')).not.toHaveText(/Responses will stream/);
  expect(errors).toEqual([]);
});

test('patient SOS reaches the ambulance portal and records arrival', async ({ page }) => {
  await register(page);
  await page.getByRole('button', { name: 'SOS Emergency' }).click();
  await expect(page.getByText('Pending', { exact: true })).toBeVisible();
  await page.goto('/ambulance');
  await expect(page.getByRole('heading', { name: 'Ambulance Fleet' })).toBeVisible();
  await expect(page.getByRole('heading', { name: patientName })).toBeVisible();
  await page.getByRole('button', { name: 'Accept Request', exact: true }).first().click();
  await page.getByRole('button', { name: 'Mark Reached', exact: true }).first().click();
  await page.goto('/patient');
  await expect(page.getByText('Reached', { exact: true })).toBeVisible();
});

test('server restores a demo profile after local data is cleared', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.medical-scene')).toBeVisible();
  await page.getByText('Explore services').click();
  await expect(page.locator('#services')).toBeInViewport();
  const saved = page.waitForResponse(response =>
    response.url().endsWith('/api/session') && response.request().method() === 'PUT'
    && response.status() === 204);
  await register(page, 'Server Fixture');
  await saved;
  await page.evaluate(() => localStorage.clear());
  await page.goto('/');
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem('mesys_health_data_v1'))).toContain('Server Fixture');
});
