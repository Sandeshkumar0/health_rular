const PDF_MEDIA_TYPE = 'application/pdf';
const A4_WIDTH = 595;
const A4_HEIGHT = 842;

function toAscii(value) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/[^\x20-\x7E\n]/g, '?');
}

function normalizeText(value) {
  return toAscii(value).replace(/\s+/g, ' ').trim();
}

function escapePdfText(value) {
  return toAscii(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(line, maxChars = 92) {
  const words = String(line || '').split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const wrapped = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      wrapped.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) wrapped.push(current);
  return wrapped;
}

function pdfColor([r, g, b]) {
  return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)}`;
}

function yFromTop(top) {
  return (A4_HEIGHT - top).toFixed(2);
}

function normalizeDate(value) {
  if (!value) return new Date().toLocaleDateString('en-IN');
  const asDate = new Date(value);
  if (Number.isNaN(asDate.getTime())) return String(value);
  return asDate.toLocaleDateString('en-IN');
}

function normalizeSignatureName(value) {
  return normalizeText(String(value || '').replace(/^Dr\.?\s*/i, '')) || 'MESYS Doctor';
}

function parseDosage(raw) {
  const match = String(raw || '').match(/(\d+\s?(mg|ml|mcg|g))/i);
  return match ? match[1] : 'As advised';
}

function normalizeMedicines(input) {
  if (Array.isArray(input) && input.length) {
    const rows = input
      .map((item) => {
        if (typeof item === 'string') {
          const name = normalizeText(item);
          return {
            name: name || 'Medication',
            dosage: parseDosage(name),
            duration: '5 days',
            instructions: 'As advised',
          };
        }

        const name = normalizeText(item?.name || item?.medicine || item?.drug || 'Medication');
        return {
          name,
          dosage: normalizeText(item?.dosage) || parseDosage(name),
          duration: normalizeText(item?.duration) || '5 days',
          instructions: normalizeText(item?.instructions || item?.frequency) || 'As advised',
        };
      })
      .filter((row) => row.name);

    if (rows.length) return rows.slice(0, 5);
  }

  const text = normalizeText(input);
  if (!text) {
    return [{
      name: 'General medication plan',
      dosage: 'As advised',
      duration: '5 days',
      instructions: 'Follow doctor advice',
    }];
  }

  const parts = text.split(',').map((part) => normalizeText(part)).filter(Boolean);
  const rows = (parts.length ? parts : [text]).map((name) => ({
    name,
    dosage: parseDosage(name),
    duration: '5 days',
    instructions: 'After food',
  }));
  return rows.slice(0, 5);
}

function buildPrescriptionStream(data) {
  const commands = [];

  const drawRect = (x, top, w, h, { fill = null, stroke = null, lineWidth = 1 } = {}) => {
    const y = A4_HEIGHT - top - h;
    if (fill) commands.push(`${pdfColor(fill)} rg`);
    if (stroke) commands.push(`${pdfColor(stroke)} RG`);
    commands.push(`${lineWidth.toFixed(2)} w`);
    commands.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${fill && stroke ? 'B' : fill ? 'f' : 'S'}`);
  };

  const drawLine = (x1, top1, x2, top2, { color = [210, 220, 238], width = 1 } = {}) => {
    commands.push(`${pdfColor(color)} RG`);
    commands.push(`${width.toFixed(2)} w`);
    commands.push(`${x1.toFixed(2)} ${yFromTop(top1)} m ${x2.toFixed(2)} ${yFromTop(top2)} l S`);
  };

  const drawText = (text, x, top, {
    size = 11,
    font = 'F1',
    color = [18, 42, 77],
    align = 'left',
  } = {}) => {
    const safe = escapePdfText(normalizeText(text));
    if (!safe) return;

    let drawX = x;
    const approxWidth = safe.length * size * 0.48;
    if (align === 'right') drawX = x - approxWidth;
    if (align === 'center') drawX = x - (approxWidth / 2);

    commands.push('BT');
    commands.push(`${pdfColor(color)} rg`);
    commands.push(`/${font} ${size.toFixed(2)} Tf`);
    commands.push(`1 0 0 1 ${drawX.toFixed(2)} ${yFromTop(top)} Tm`);
    commands.push(`(${safe}) Tj`);
    commands.push('ET');
  };

  const drawWrapped = (text, x, top, maxChars, options = {}) => {
    const lines = wrapLine(normalizeText(text), maxChars).slice(0, options.maxLines || 3);
    const lineHeight = options.lineHeight || 13;
    lines.forEach((line, index) => {
      drawText(line, x, top + (index * lineHeight), options);
    });
  };

  const {
    hospitalName,
    hospitalTagline,
    doctorName,
    doctorQualification,
    doctorRegNo,
    patientName,
    patientAgeSex,
    patientId,
    date,
    opdId,
    vitals,
    complaints,
    observations,
    investigations,
    diagnosis,
    icdCode,
    medicines,
    signatureName,
  } = data;

  drawRect(28, 28, 539, 784, { stroke: [214, 223, 238], lineWidth: 1 });

  drawRect(42, 44, 42, 42, { fill: [85, 88, 226], stroke: [85, 88, 226] });
  drawText('+', 63, 71, { font: 'F2', size: 19, color: [255, 255, 255], align: 'center' });

  drawText(hospitalName, 94, 63, { font: 'F2', size: 16, color: [52, 58, 134] });
  drawText(hospitalTagline, 94, 82, { size: 9, color: [109, 121, 150] });
  drawText('ISO 9001:2015 Certified | Ph: +91 80 2233 4455', 94, 95, { size: 8, color: [125, 135, 160] });

  drawText(doctorName, 532, 62, { font: 'F2', size: 14, color: [40, 51, 74], align: 'right' });
  drawText(doctorQualification, 532, 79, { font: 'F2', size: 10, color: [66, 80, 105], align: 'right' });
  drawText('General Physician', 532, 93, { size: 9, color: [104, 116, 142], align: 'right' });
  drawText(`Reg No: ${doctorRegNo}`, 532, 106, { size: 8.5, color: [123, 133, 157], align: 'right' });

  drawLine(36, 118, 559, 118, { color: [88, 94, 224], width: 2 });

  drawRect(40, 128, 515, 76, { fill: [245, 247, 252], stroke: [219, 227, 239] });

  drawText('PATIENT:', 52, 153, { font: 'F2', size: 9, color: [98, 112, 139] });
  drawText(patientName, 116, 153, { font: 'F2', size: 16, color: [31, 43, 68] });
  drawText('AGE/SEX:', 52, 173, { font: 'F2', size: 9, color: [98, 112, 139] });
  drawText(patientAgeSex, 116, 173, { size: 11, color: [50, 63, 90] });
  drawText('UHID:', 52, 191, { font: 'F2', size: 9, color: [98, 112, 139] });
  drawText(patientId, 116, 191, { size: 10, color: [50, 63, 90] });

  drawText('DATE:', 502, 153, { font: 'F2', size: 9, color: [98, 112, 139], align: 'right' });
  drawText(date, 532, 153, { font: 'F2', size: 11, color: [55, 70, 100], align: 'right' });
  drawText('OPD ID:', 502, 173, { font: 'F2', size: 9, color: [98, 112, 139], align: 'right' });
  drawText(opdId, 532, 173, { font: 'F2', size: 10, color: [55, 70, 100], align: 'right' });

  drawRect(40, 214, 515, 82, { stroke: [226, 231, 240] });
  drawLine(169, 214, 169, 296, { color: [230, 235, 243], width: 1 });
  drawLine(298, 214, 298, 296, { color: [230, 235, 243], width: 1 });
  drawLine(427, 214, 427, 296, { color: [230, 235, 243], width: 1 });
  drawLine(40, 255, 555, 255, { color: [230, 235, 243], width: 1 });

  const topVitals = [
    { label: 'BP', value: vitals.bp, unit: 'mmHg' },
    { label: 'PULSE', value: vitals.pulse, unit: 'bpm' },
    { label: 'TEMP', value: vitals.temp, unit: 'F' },
    { label: 'SPO2', value: vitals.spo2, unit: '%' },
  ];
  const bottomVitals = [
    { label: 'WEIGHT', value: vitals.weight, unit: 'kg' },
    { label: 'BMI', value: vitals.bmi, unit: '' },
    { label: 'HEIGHT', value: vitals.height, unit: 'cm' },
    { label: 'RR', value: vitals.rr, unit: '/min' },
  ];

  topVitals.forEach((item, index) => {
    const x = 52 + (index * 129);
    drawText(item.label, x, 232, { font: 'F2', size: 8, color: [121, 133, 157] });
    drawText(item.value, x, 248, { font: 'F2', size: 15, color: [40, 52, 79] });
    if (item.unit) drawText(item.unit, x + 50, 248, { size: 8, color: [134, 144, 165] });
  });

  bottomVitals.forEach((item, index) => {
    const x = 52 + (index * 129);
    drawText(item.label, x, 272, { font: 'F2', size: 8, color: [121, 133, 157] });
    drawText(item.value, x, 288, { font: 'F2', size: 15, color: [40, 52, 79] });
    if (item.unit) drawText(item.unit, x + 50, 288, { size: 8, color: [134, 144, 165] });
  });

  drawRect(40, 310, 150, 248, { stroke: [224, 230, 241] });
  drawLine(40, 372, 190, 372, { color: [232, 237, 245], width: 1 });
  drawLine(40, 432, 190, 432, { color: [232, 237, 245], width: 1 });
  drawLine(40, 492, 190, 492, { color: [232, 237, 245], width: 1 });

  drawText('COMPLAINTS', 48, 330, { font: 'F2', size: 11, color: [66, 80, 105] });
  drawWrapped(complaints, 48, 348, 24, { size: 9.5, color: [80, 95, 122], maxLines: 2, lineHeight: 12 });

  drawText('OBSERVATIONS', 48, 390, { font: 'F2', size: 11, color: [66, 80, 105] });
  drawWrapped(observations, 48, 408, 24, { size: 9.5, color: [80, 95, 122], maxLines: 2, lineHeight: 12 });

  drawText('INVESTIGATIONS', 48, 450, { font: 'F2', size: 11, color: [66, 80, 105] });
  drawWrapped(investigations, 48, 468, 24, { size: 9.5, color: [80, 95, 122], maxLines: 2, lineHeight: 12 });

  drawText('DIAGNOSIS', 48, 510, { font: 'F2', size: 11, color: [66, 80, 105] });
  drawWrapped(diagnosis, 48, 528, 24, { size: 9.5, color: [80, 95, 122], maxLines: 2, lineHeight: 12 });
  drawText(`ICD-10: ${icdCode}`, 48, 548, { size: 8.5, color: [122, 133, 157] });

  drawRect(206, 310, 349, 248, { stroke: [224, 230, 241] });
  drawText('Rx', 216, 356, { font: 'F3', size: 42, color: [70, 76, 160] });

  drawRect(216, 370, 329, 26, { fill: [246, 248, 252], stroke: [233, 238, 246] });
  drawText('Medicine Name', 226, 387, { font: 'F2', size: 10, color: [109, 121, 150] });
  drawText('Dosage', 340, 387, { font: 'F2', size: 10, color: [109, 121, 150] });
  drawText('Duration', 408, 387, { font: 'F2', size: 10, color: [109, 121, 150] });
  drawText('Instructions', 471, 387, { font: 'F2', size: 10, color: [109, 121, 150] });

  const rowHeight = 30;
  medicines.forEach((med, index) => {
    const rowTop = 396 + (index * rowHeight);
    if (rowTop + rowHeight > 516) return;
    drawLine(216, rowTop + rowHeight, 545, rowTop + rowHeight, { color: [238, 242, 248], width: 1 });
    drawWrapped(med.name, 226, rowTop + 18, 22, { size: 9.5, color: [54, 67, 94], maxLines: 1 });
    drawWrapped(med.dosage, 340, rowTop + 18, 10, { size: 9.5, color: [54, 67, 94], maxLines: 1 });
    drawWrapped(med.duration, 408, rowTop + 18, 9, { size: 9.5, color: [54, 67, 94], maxLines: 1 });
    drawWrapped(med.instructions, 471, rowTop + 18, 13, { size: 9.5, color: [54, 67, 94], maxLines: 1 });
  });

  drawLine(390, 560, 533, 560, { color: [205, 214, 230], width: 1.2 });
  drawText(signatureName, 462, 546, { font: 'F3', size: 17, color: [70, 76, 160], align: 'center' });
  drawText("Doctor's Signature", 462, 578, { font: 'F2', size: 11, color: [65, 78, 106], align: 'center' });

  drawLine(40, 612, 555, 612, { color: [229, 104, 104], width: 1.5 });
  drawText('THIS PRESCRIPTION IS COMPUTER GENERATED AND VALID WITH DIGITAL SIGNATURE', 298, 628, {
    font: 'F2',
    size: 8,
    color: [150, 160, 181],
    align: 'center',
  });

  return commands.join('\n');
}

function buildPdfFromStream(streamContent) {
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>\nendobj\n',
    `7 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const objectDef of objects) {
    offsets.push(pdf.length);
    pdf += objectDef;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([pdf], { type: PDF_MEDIA_TYPE });
}

function splitReportLine(line) {
  const raw = normalizeText(line);
  if (!raw) return null;
  const separatorIndex = raw.indexOf(':');
  if (separatorIndex === -1) {
    return { label: 'Details', value: raw };
  }
  const label = normalizeText(raw.slice(0, separatorIndex)) || 'Details';
  const value = normalizeText(raw.slice(separatorIndex + 1)) || '-';
  return { label, value };
}

function buildClinicalReportStream(data) {
  const commands = [];

  const drawRect = (x, top, w, h, { fill = null, stroke = null, lineWidth = 1 } = {}) => {
    const y = A4_HEIGHT - top - h;
    if (fill) commands.push(`${pdfColor(fill)} rg`);
    if (stroke) commands.push(`${pdfColor(stroke)} RG`);
    commands.push(`${lineWidth.toFixed(2)} w`);
    commands.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${fill && stroke ? 'B' : fill ? 'f' : 'S'}`);
  };

  const drawLine = (x1, top1, x2, top2, { color = [216, 226, 241], width = 1 } = {}) => {
    commands.push(`${pdfColor(color)} RG`);
    commands.push(`${width.toFixed(2)} w`);
    commands.push(`${x1.toFixed(2)} ${yFromTop(top1)} m ${x2.toFixed(2)} ${yFromTop(top2)} l S`);
  };

  const drawText = (text, x, top, {
    size = 11,
    font = 'F1',
    color = [24, 45, 79],
    align = 'left',
  } = {}) => {
    const safe = escapePdfText(normalizeText(text));
    if (!safe) return;
    let drawX = x;
    const approxWidth = safe.length * size * 0.46;
    if (align === 'center') drawX = x - (approxWidth / 2);
    if (align === 'right') drawX = x - approxWidth;
    commands.push('BT');
    commands.push(`${pdfColor(color)} rg`);
    commands.push(`/${font} ${size.toFixed(2)} Tf`);
    commands.push(`1 0 0 1 ${drawX.toFixed(2)} ${yFromTop(top)} Tm`);
    commands.push(`(${safe}) Tj`);
    commands.push('ET');
  };

  const drawWrapped = (text, x, top, maxChars, options = {}) => {
    const lines = wrapLine(normalizeText(text), maxChars).slice(0, options.maxLines || 6);
    const lineHeight = options.lineHeight || 12;
    lines.forEach((line, idx) => {
      drawText(line, x, top + (idx * lineHeight), options);
    });
    return lines.length;
  };

  const signatureName = normalizeSignatureName(data.signatureName);

  drawRect(24, 24, 547, 794, { stroke: [214, 223, 238], lineWidth: 1 });

  drawRect(24, 24, 547, 64, { fill: [23, 84, 176], stroke: [23, 84, 176] });
  drawRect(36, 38, 28, 28, { fill: [244, 196, 48], stroke: [244, 196, 48] });
  drawText('+', 50, 58, { font: 'F2', size: 14, color: [24, 45, 79], align: 'center' });
  drawText('MESYS Healthcare', 72, 48, { font: 'F2', size: 16, color: [255, 255, 255] });
  drawText('District Health Center, Rural Zone', 72, 64, { size: 9, color: [229, 239, 255] });
  drawText(data.title, 552, 52, { font: 'F2', size: 13, color: [255, 255, 255], align: 'right' });
  drawText(`Generated: ${data.generatedAt}`, 552, 66, { size: 8.5, color: [229, 239, 255], align: 'right' });

  drawRect(36, 96, 523, 58, { fill: [247, 250, 255], stroke: [220, 228, 241] });
  drawText(`Patient: ${data.patientName}`, 48, 116, { font: 'F2', size: 11, color: [31, 63, 122] });
  drawText(`Doctor: ${data.doctorName}`, 48, 132, { size: 10, color: [61, 82, 116] });
  drawText(`Date: ${data.reportDate}`, 552, 116, { size: 10, color: [61, 82, 116], align: 'right' });
  drawText(`Report ID: ${data.reportId}`, 552, 132, { size: 10, color: [61, 82, 116], align: 'right' });

  drawRect(36, 166, 523, 24, { fill: [236, 244, 255], stroke: [214, 223, 238] });
  drawText('Field', 48, 182, { font: 'F2', size: 10, color: [23, 84, 176] });
  drawText('Clinical Details', 210, 182, { font: 'F2', size: 10, color: [23, 84, 176] });

  let currentTop = 190;
  data.rows.forEach((row) => {
    if (currentTop > 760) return;
    const valueLines = wrapLine(row.value, 78);
    const rowHeight = Math.max(24, (valueLines.length * 11) + 10);
    if (currentTop + rowHeight > 790) return;
    drawRect(36, currentTop, 523, rowHeight, { stroke: [228, 234, 245] });
    drawLine(198, currentTop, 198, currentTop + rowHeight, { color: [228, 234, 245], width: 1 });
    drawText(row.label, 48, currentTop + 16, { font: 'F2', size: 10, color: [53, 73, 109] });
    drawWrapped(row.value, 210, currentTop + 16, 78, { size: 10, color: [29, 49, 84], lineHeight: 11 });
    currentTop += rowHeight;
  });

  drawLine(384, 738, 538, 738, { color: [205, 214, 230], width: 1.2 });
  drawText(signatureName, 461, 724, { font: 'F3', size: 16, color: [70, 76, 160], align: 'center' });
  drawText("Doctor's Signature", 461, 756, { font: 'F2', size: 10.5, color: [65, 78, 106], align: 'center' });

  drawLine(36, 796, 559, 796, { color: [229, 104, 104], width: 1.5 });
  drawText('THIS COMPUTER GENERATED MEDICAL REPORT IS VALID WITH DIGITAL SIGNATURE', 297, 808, {
    size: 8,
    color: [141, 153, 175],
    align: 'center',
  });

  return commands.join('\n');
}

export function toPdfFileName(fileName, fallbackBase = 'document') {
  const raw = String(fileName || '').trim();
  if (!raw) return `${fallbackBase}.pdf`;
  if (/\.pdf$/i.test(raw)) return raw;
  return raw.replace(/\.[^.]+$/, '') + '.pdf';
}

export function createSimplePdfBlob({ title = 'Document', lines = [] } = {}) {
  const preparedLines = [title, '', ...lines.map((line) => String(line ?? ''))];
  const wrappedLines = preparedLines.flatMap((line) => wrapLine(line));
  const safeLines = wrappedLines.slice(0, 180).map((line) => escapePdfText(line));

  const contentLines = ['BT', '/F1 11 Tf', '50 800 Td'];
  safeLines.forEach((line, index) => {
    if (index > 0) contentLines.push('0 -14 Td');
    contentLines.push(`(${line}) Tj`);
  });
  contentLines.push('ET');
  const streamContent = contentLines.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const objectDef of objects) {
    offsets.push(pdf.length);
    pdf += objectDef;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: PDF_MEDIA_TYPE });
}

export function createProfessionalPrescriptionPdfBlob(input = {}) {
  const doctorName = normalizeText(input.doctorName || input.doctor || 'Dr. MESYS Doctor');
  const signatureName = normalizeText(input.signatureName || doctorName.replace(/^Dr\.?\s*/i, '') || 'Doctor');
  const patientName = normalizeText(input.patientName || 'Patient');
  const patientAgeSex = normalizeText(input.patientAgeSex || [input.age, input.gender].filter(Boolean).join(' / ') || '45 Yrs / Male');
  const patientId = normalizeText(input.patientId || input.uhid || `UHID-${String(Date.now()).slice(-4)}`);
  const complaints = normalizeText(input.complaints || input.notes || 'General follow-up');
  const observations = normalizeText(input.observations || input.notes || 'Clinical examination normal.');
  const investigations = normalizeText(input.investigations || (Array.isArray(input.recommendedTests) ? input.recommendedTests.join(', ') : 'As needed'));
  const diagnosis = normalizeText(input.diagnosis || 'General diagnosis');
  const icdCode = normalizeText(input.icdCode || 'A09');
  const medicines = normalizeMedicines(input.medicines || input.medicine || input.details);
  const vitalsInput = input.vitals || {};

  const vitals = {
    bp: normalizeText(vitalsInput.bp || '120/80') || '120/80',
    pulse: normalizeText(vitalsInput.pulse || '72') || '72',
    temp: normalizeText(vitalsInput.temp || '98.6') || '98.6',
    spo2: normalizeText(vitalsInput.spo2 || '98') || '98',
    weight: normalizeText(vitalsInput.weight || '70') || '70',
    bmi: normalizeText(vitalsInput.bmi || '24.2') || '24.2',
    height: normalizeText(vitalsInput.height || '170') || '170',
    rr: normalizeText(vitalsInput.rr || '18') || '18',
  };

  const prescriptionData = {
    hospitalName: normalizeText(input.hospitalName || 'MESYS Hospital'),
    hospitalTagline: normalizeText(input.hospitalTagline || 'District Health Center, Rural Zone - 562110'),
    doctorName,
    doctorQualification: normalizeText(input.doctorQualification || 'MBBS, MD'),
    doctorRegNo: normalizeText(input.doctorRegNo || 'KMC-44922'),
    patientName,
    patientAgeSex,
    patientId,
    date: normalizeDate(input.date),
    opdId: normalizeText(input.opdId || `#GC-${String(Date.now()).slice(-4)}`),
    vitals,
    complaints,
    observations,
    investigations,
    diagnosis,
    icdCode,
    medicines,
    signatureName,
  };

  const streamContent = buildPrescriptionStream(prescriptionData);
  return buildPdfFromStream(streamContent);
}

export function createClinicalReportPdfBlob({
  title = 'Medical Report',
  patientName = 'Patient',
  doctorName = 'MESYS Doctor',
  signatureName,
  reportDate,
  reportId,
  lines = [],
} = {}) {
  const normalizedRows = (lines || [])
    .map(splitReportLine)
    .filter(Boolean);

  const patientFromRows = normalizedRows.find((row) => row.label.toLowerCase() === 'patient')?.value;
  const doctorFromRows = normalizedRows.find((row) => row.label.toLowerCase() === 'doctor')?.value;
  const dateFromRows = normalizedRows.find((row) => row.label.toLowerCase() === 'date')?.value;

  const filteredRows = normalizedRows.filter((row) => {
    const label = row.label.toLowerCase();
    return !['patient', 'doctor', 'date'].includes(label);
  });

  const rows = filteredRows.length ? filteredRows : [{ label: 'Summary', value: 'No additional clinical details provided.' }];
  const streamContent = buildClinicalReportStream({
    title: normalizeText(title || 'Medical Report'),
    patientName: normalizeText(patientFromRows || patientName || 'Patient'),
    doctorName: normalizeText(doctorFromRows || doctorName || 'MESYS Doctor'),
    signatureName: normalizeSignatureName(signatureName || doctorFromRows || doctorName || 'MESYS Doctor'),
    reportDate: normalizeText(dateFromRows || normalizeDate(reportDate)),
    reportId: normalizeText(reportId || `MR-${String(Date.now()).slice(-6)}`),
    generatedAt: new Date().toLocaleString('en-IN'),
    rows,
  });

  return buildPdfFromStream(streamContent);
}

export function downloadPdfFromLines({ fileName, title, lines }) {
  const blob = createSimplePdfBlob({ title, lines });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = toPdfFileName(fileName, `document-${Date.now()}`);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function downloadProfessionalPrescriptionPdf({ fileName, ...data } = {}) {
  const blob = createProfessionalPrescriptionPdfBlob(data);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = toPdfFileName(fileName, `prescription-${Date.now()}`);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function downloadClinicalReportPdf({ fileName, ...data } = {}) {
  const blob = createClinicalReportPdfBlob(data);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = toPdfFileName(fileName, `medical-report-${Date.now()}`);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function openPdfFromLines({ title, lines }) {
  const blob = createSimplePdfBlob({ title, lines });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
