export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function formatNumber(value) {
  if (value === null || value === undefined) return "—";
  return Number(value).toLocaleString();
}

export function pickArray(data) {
  if (Array.isArray(data)) return data;
  for (const key of ["items", "data", "results", "batches", "records", "shipments"]) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
}

export function getId(item) {
  return item?.id ?? item?.batch_id ?? item?.shipment_id ?? item?.uuid;
}

export function statusClass(status = "") {
  return String(status).toLowerCase().replaceAll(" ", "-");
}
