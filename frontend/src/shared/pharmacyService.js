import { getHealthData, updateHealthData } from './healthStore';

const tokenize = (text = '') =>
  String(text || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

const normalizeMedicineName = (value = '') =>
  String(value || '')
    .replace(/\s+/g, ' ')
    .trim();

function locationScore(pharmacyLocation, patientLocation) {
  if (!patientLocation) return 0;
  const pharmacyTokens = new Set(tokenize(pharmacyLocation));
  const patientTokens = tokenize(patientLocation);
  return patientTokens.reduce((score, token) => (pharmacyTokens.has(token) ? score + 1 : score), 0);
}

function getPharmacyRoute(pharmacies = [], patientLocation = '') {
  return [...pharmacies].sort((a, b) => {
    const scoreDiff = locationScore(b.location, patientLocation) - locationScore(a.location, patientLocation);
    if (scoreDiff !== 0) return scoreDiff;
    const distanceA = typeof a.distanceKm === 'number' ? a.distanceKm : Number.MAX_SAFE_INTEGER;
    const distanceB = typeof b.distanceKm === 'number' ? b.distanceKm : Number.MAX_SAFE_INTEGER;
    if (distanceA !== distanceB) return distanceA - distanceB;
    return a.name.localeCompare(b.name);
  });
}

function extractMedicinesFromArray(items = []) {
  return items
    .map((item) => {
      if (typeof item === 'string') return normalizeMedicineName(item);
      if (item && typeof item === 'object') return normalizeMedicineName(item.name || item.medicine || '');
      return '';
    })
    .filter(Boolean);
}

function extractMedicinesFromText(text = '') {
  return String(text || '')
    .split(',')
    .map((item) => normalizeMedicineName(item))
    .filter(Boolean);
}

function uniqueMedicines(list = []) {
  return Array.from(new Set(list.map((item) => normalizeMedicineName(item)).filter(Boolean)));
}

export function getMedicineList(medicines) {
  if (Array.isArray(medicines)) return uniqueMedicines(extractMedicinesFromArray(medicines));
  return uniqueMedicines(extractMedicinesFromText(medicines));
}

function normalizeMedicinesText(medicines) {
  return getMedicineList(medicines).join(', ');
}

function findInventoryKey(inventory = {}, medicineName = '') {
  const target = normalizeMedicineName(medicineName).toLowerCase();
  if (!target) return null;
  return (
    Object.keys(inventory).find((key) => normalizeMedicineName(key).toLowerCase() === target) ||
    Object.keys(inventory).find((key) => normalizeMedicineName(key).toLowerCase().includes(target)) ||
    Object.keys(inventory).find((key) => target.includes(normalizeMedicineName(key).toLowerCase())) ||
    null
  );
}

function getAvailableQuantity(pharmacy = {}, medicineName = '') {
  const inventory = pharmacy.inventory || {};
  const key = findInventoryKey(inventory, medicineName);
  const quantity = key ? Number(inventory[key] || 0) : 0;
  return Number.isFinite(quantity) ? Math.max(0, quantity) : 0;
}

function getMedicineUnitPrice(pharmacy = {}, medicineName = '') {
  const pricing = pharmacy.pricing || {};
  const key = findInventoryKey(pricing, medicineName);
  const value = key ? Number(pricing[key]) : 0;
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

export function evaluatePharmacyStockForMedicines(pharmacy = {}, medicineList = []) {
  const requested = getMedicineList(medicineList);
  const items = requested.map((medicine) => {
    const availableQty = getAvailableQuantity(pharmacy, medicine);
    return {
      name: medicine,
      availableQty,
      hasStock: availableQty > 0,
    };
  });

  const availableCount = items.filter((item) => item.hasStock).length;
  const totalCount = items.length;
  return {
    items,
    availableCount,
    totalCount,
    allAvailable: totalCount > 0 ? availableCount === totalCount : true,
  };
}

export function evaluatePharmacyStock(request, pharmacy) {
  const medicines = request?.requestedMedicines || request?.medicines || [];
  return evaluatePharmacyStockForMedicines(pharmacy, medicines);
}

export function getPharmacyOptionsForRequest({
  request,
  pharmacies = [],
  patientLocation = '',
  medicineSearch = '',
}) {
  if (!request) return [];
  const searchToken = normalizeMedicineName(medicineSearch).toLowerCase();
  const requestedMedicines = getMedicineList(request.requestedMedicines || request.medicines);

  return pharmacies
    .map((pharmacy) => {
      const stock = evaluatePharmacyStockForMedicines(pharmacy, requestedMedicines);
      const priceBreakdown = requestedMedicines.map((medicine) => ({
        medicine,
        unitPrice: getMedicineUnitPrice(pharmacy, medicine),
      }));
      const estimatedTotal = priceBreakdown.reduce((sum, item) => sum + item.unitPrice, 0);
      const nearbyScore = locationScore(pharmacy.location, patientLocation || request.patientLocation || '');
      const distanceKm = typeof pharmacy.distanceKm === 'number' ? pharmacy.distanceKm : null;
      const hasSearchMatch = searchToken
        ? Object.keys(pharmacy.inventory || {}).some((medicine) =>
            normalizeMedicineName(medicine).toLowerCase().includes(searchToken),
          )
        : true;

      return {
        ...pharmacy,
        nearbyScore,
        distanceKm,
        hasSearchMatch,
        stock,
        priceBreakdown,
        estimatedTotal,
      };
    })
    .filter((item) => item.hasSearchMatch)
    .sort((a, b) => {
      if (a.stock.allAvailable !== b.stock.allAvailable) return a.stock.allAvailable ? -1 : 1;
      if (a.estimatedTotal !== b.estimatedTotal) return a.estimatedTotal - b.estimatedTotal;
      if (a.nearbyScore !== b.nearbyScore) return b.nearbyScore - a.nearbyScore;
      const distanceA = typeof a.distanceKm === 'number' ? a.distanceKm : Number.MAX_SAFE_INTEGER;
      const distanceB = typeof b.distanceKm === 'number' ? b.distanceKm : Number.MAX_SAFE_INTEGER;
      if (distanceA !== distanceB) return distanceA - distanceB;
      if (a.stock.availableCount !== b.stock.availableCount) return b.stock.availableCount - a.stock.availableCount;
      return a.name.localeCompare(b.name);
    });
}

export function createPrescriptionRequest({
  prescriptionId,
  patientId,
  patientName,
  patientLocation,
  medicines,
  prescriptionFile,
}) {
  const now = new Date().toISOString();
  const nextState = updateHealthData((current) => {
    const selectedPatientId = String(patientId || current.patient?.id || '');
    const selectedPatientName = patientName || current.patient?.name || 'Patient';
    const selectedLocation = patientLocation || current.patientLocation || current.patient?.city || '';
    const route = getPharmacyRoute(current.pharmacies || [], selectedLocation);
    const routePharmacyIds = route.map((item) => item.id);
    const currentPharmacyId = routePharmacyIds[0] || null;
    const requestedMedicines = getMedicineList(medicines);
    const medicinesText = normalizeMedicinesText(medicines);

    const request = {
      id: Date.now(),
      prescriptionId: prescriptionId || `RX-${Date.now()}`,
      patientId: selectedPatientId,
      patientName: selectedPatientName,
      patientLocation: selectedLocation,
      medicines: medicinesText,
      requestedMedicines,
      prescriptionFile: prescriptionFile || '',
      status: currentPharmacyId ? 'pending' : 'rejected',
      currentPharmacyIndex: 0,
      currentPharmacyId,
      routePharmacyIds,
      acceptedPharmacyId: null,
      createdAt: now,
      updatedAt: now,
      history: currentPharmacyId
        ? []
        : [{ pharmacyId: null, action: 'system-rejected', note: 'No pharmacy available', at: now }],
    };

    return {
      ...current,
      prescriptionRequests: [request, ...(current.prescriptionRequests || [])],
    };
  });

  return nextState.prescriptionRequests[0];
}

export function createDummyPrescriptionRequest(overrides = {}) {
  const state = getHealthData();
  const now = Date.now();
  const defaultMedicines = ['Paracetamol 500mg', 'Pantoprazole 40mg', 'Aspirin 75mg'];
  return createPrescriptionRequest({
    prescriptionId: overrides.prescriptionId || `RX-DUMMY-${String(now).slice(-6)}`,
    patientId: overrides.patientId || state.patient?.id,
    patientName: overrides.patientName || state.patient?.name,
    patientLocation: overrides.patientLocation || state.patientLocation || state.patient?.city || '',
    medicines: overrides.medicines || defaultMedicines,
    prescriptionFile: overrides.prescriptionFile || `dummy-prescription-${now}.pdf`,
  });
}

function decrementInventory(inventory = {}, medicineName = '', quantity = 1) {
  const key = findInventoryKey(inventory, medicineName) || normalizeMedicineName(medicineName);
  const current = Number(inventory[key] || 0);
  return {
    ...inventory,
    [key]: Math.max(0, current - quantity),
  };
}

function updatePharmacyInventory(pharmacies = [], pharmacyId, updater) {
  return pharmacies.map((item) =>
    item.id === pharmacyId
      ? {
          ...item,
          inventory: updater(item.inventory || {}),
        }
      : item,
  );
}

export function respondToPrescriptionRequest({ requestId, pharmacyId, decision }) {
  const preferredAction = decision === 'accept' ? 'accept' : 'reject';
  const now = new Date().toISOString();
  let response = { ok: false, action: preferredAction, message: 'Unable to process request.' };

  updateHealthData((current) => {
    const requests = current.prescriptionRequests || [];
    const index = requests.findIndex((item) => item.id === requestId);
    if (index === -1) {
      response = { ok: false, action: preferredAction, message: 'Prescription request not found.' };
      return current;
    }

    const existing = requests[index];
    if (existing.status !== 'pending') {
      response = { ok: false, action: preferredAction, message: 'Request already handled.' };
      return current;
    }
    if (existing.currentPharmacyId !== pharmacyId) {
      response = { ok: false, action: preferredAction, message: 'Request is assigned to another pharmacy.' };
      return current;
    }

    const activePharmacy = (current.pharmacies || []).find((item) => item.id === pharmacyId);
    const stockStatus = evaluatePharmacyStock(existing, activePharmacy || {});
    const finalAction =
      preferredAction === 'accept' && !stockStatus.allAvailable ? 'reject' : preferredAction;

    const next = { ...existing };
    next.updatedAt = now;
    next.history = [
      ...(existing.history || []),
      {
        pharmacyId,
        action: finalAction,
        note:
          preferredAction === 'accept' && !stockStatus.allAvailable
            ? 'Auto-rejected due to insufficient stock'
            : undefined,
        at: now,
      },
    ];

    let nextPharmacies = current.pharmacies || [];

    if (finalAction === 'accept') {
      next.status = 'accepted';
      next.acceptedPharmacyId = pharmacyId;
      next.currentPharmacyId = pharmacyId;
      nextPharmacies = updatePharmacyInventory(current.pharmacies || [], pharmacyId, (inventory) =>
        getMedicineList(existing.requestedMedicines || existing.medicines).reduce(
          (acc, medicine) => decrementInventory(acc, medicine, 1),
          { ...inventory },
        ),
      );
      response = {
        ok: true,
        action: 'accept',
        message: `Accepted. Stock reserved for ${existing.patientName}.`,
      };
    } else {
      const nextIndex = existing.currentPharmacyIndex + 1;
      if (nextIndex < (existing.routePharmacyIds || []).length) {
        next.currentPharmacyIndex = nextIndex;
        next.currentPharmacyId = existing.routePharmacyIds[nextIndex];
        next.status = 'pending';
        response = {
          ok: true,
          action: 'reject',
          message:
            preferredAction === 'accept'
              ? 'Insufficient stock. Request moved to next nearby pharmacy.'
              : 'Rejected. Request moved to next nearby pharmacy.',
        };
      } else {
        next.currentPharmacyIndex = nextIndex;
        next.currentPharmacyId = null;
        next.status = 'rejected';
        response = {
          ok: true,
          action: 'reject',
          message: 'Rejected. No more nearby pharmacies available.',
        };
      }
    }

    const updatedRequests = [...requests];
    updatedRequests[index] = next;
    return {
      ...current,
      pharmacies: nextPharmacies,
      prescriptionRequests: updatedRequests,
    };
  });

  return response;
}

export function updatePharmacyStock({ pharmacyId, medicineName, delta = 0, absolute }) {
  const normalizedName = normalizeMedicineName(medicineName);
  if (!normalizedName) return false;
  let updated = false;

  updateHealthData((current) => {
    const pharmacies = (current.pharmacies || []).map((pharmacy) => {
      if (pharmacy.id !== pharmacyId) return pharmacy;
      const key = findInventoryKey(pharmacy.inventory || {}, normalizedName) || normalizedName;
      const currentQty = Number((pharmacy.inventory || {})[key] || 0);
      const nextQty = typeof absolute === 'number' ? absolute : currentQty + Number(delta || 0);
      updated = true;
      return {
        ...pharmacy,
        inventory: {
          ...(pharmacy.inventory || {}),
          [key]: Math.max(0, Number.isFinite(nextQty) ? nextQty : 0),
        },
      };
    });
    return {
      ...current,
      pharmacies,
    };
  });

  return updated;
}

export function getPharmacyInbox(pharmacyId) {
  const data = getHealthData();
  return (data.prescriptionRequests || []).filter(
    (item) => item.status === 'pending' && item.currentPharmacyId === pharmacyId,
  );
}

export function getPharmacyName(pharmacyId, pharmacies = []) {
  return pharmacies.find((item) => item.id === pharmacyId)?.name || 'Unknown Pharmacy';
}
