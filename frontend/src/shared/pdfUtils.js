const PDF_MEDIA_TYPE = 'application/pdf';

function toAscii(value) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/[^\x20-\x7E\n]/g, '?');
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

export function openPdfFromLines({ title, lines }) {
  const blob = createSimplePdfBlob({ title, lines });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
