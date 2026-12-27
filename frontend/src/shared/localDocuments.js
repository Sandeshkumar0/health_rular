const FILE_TYPES = {
  pdf: 'application/pdf',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  dcm: 'application/octet-stream',
};

export const DOCUMENT_ACCEPT = '.pdf,.jpeg,.jpg,.png,.dcm';

function openDocumentStore() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('mesys-demo-documents', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function accessDocument(mode, operation) {
  const database = await openDocumentStore();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction('files', mode);
      const request = operation(transaction.objectStore('files'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export async function saveLocalDocument(file, name) {
  const extension = name.split('.').pop().toLowerCase();
  const type = Object.hasOwn(FILE_TYPES, extension) && FILE_TYPES[extension];
  if (!type || file.size === 0 || file.size > 50 * 1024 * 1024) {
    throw new Error('Choose a non-empty PDF, JPEG, PNG, or DICOM file up to 50 MB.');
  }
  const id = crypto.randomUUID();
  await accessDocument('readwrite', (store) => store.add(file.slice(0, file.size, type), id));
  return id;
}

async function getDocumentUrl(document) {
  if (document.documentId) {
    const blob = await accessDocument('readonly', (store) => store.get(document.documentId));
    if (blob) return URL.createObjectURL(blob);
  }
  if (document.fileUrl && !document.fileUrl.startsWith('blob:')) return document.fileUrl;
  throw new Error('This file is unavailable in this browser.');
}

export async function previewLocalDocument(document) {
  const tab = window.open('about:blank', '_blank');
  if (!tab) throw new Error('Allow pop-ups to preview this file.');
  tab.opener = null;
  try {
    const url = await getDocumentUrl(document);
    tab.location.replace(url);
    if (url.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (error) {
    tab.close();
    throw error;
  }
}

export async function downloadLocalDocument(file, name) {
  const url = await getDocumentUrl(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  if (url.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(url), 60000);
}
