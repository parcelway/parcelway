const ParcelData = (() => {
  const STORAGE_KEY = "parcelway_shipments_v1";
  const statuses = [
    "Shipment information received",
    "Package collected",
    "In transit",
    "Arrived at facility",
    "Out for delivery",
    "Delivered",
    "Delivery attempted",
    "Exception"
  ];

  function getAll() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
    catch { return []; }
  }
  function saveAll(items) { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }
  function createTrackingNumber(items) {
    const year = new Date().getFullYear();
    const numbers = items.map(x => Number((x.trackingNumber || "").split("-").pop())).filter(Number.isFinite);
    const next = Math.max(0, ...numbers) + 1;
    return `PW-${year}-${String(next).padStart(6, "0")}`;
  }
  function add(shipment) {
    const items = getAll();
    const chosenTrackingNumber = String(shipment.trackingNumber || "").trim();
    if (!chosenTrackingNumber) return {error: "Enter a tracking ID."};
    if (items.some(x => x.trackingNumber.toLowerCase() === chosenTrackingNumber.toLowerCase())) {
      return {error: "That tracking ID is already in use. Choose another one."};
    }
    shipment.id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    shipment.trackingNumber = chosenTrackingNumber;
    shipment.history = [{
      status: "Shipment information received",
      location: shipment.origin,
      note: "Shipment details have been registered.",
      date: new Date().toISOString()
    }];
    items.unshift(shipment);
    saveAll(items);
    return shipment;
  }
  function update(trackingNumber, status, location, note, progress) {
    const items = getAll();
    const item = items.find(x => x.trackingNumber.toLowerCase() === trackingNumber.trim().toLowerCase());
    if (!item) return false;
    item.status = status;
    item.currentLocation = location;
    if (Number.isFinite(progress)) item.progress = Math.max(0, Math.min(100, progress));
    else item.progress = status === "Delivered" ? 100 : status === "Out for delivery" ? 82 : item.progress ?? 0;
    item.history = item.history || [];
    item.history.unshift({status, location, note: note || status, date: new Date().toISOString()});
    saveAll(items);
    return true;
  }
  function remove(id) { saveAll(getAll().filter(x => x.id !== id)); }
  function edit(id, values) {
    const items = getAll();
    const item = items.find(x => x.id === id);
    if (!item) return {error: "Shipment not found."};
    const chosenTrackingNumber = String(values.trackingNumber || "").trim();
    if (!chosenTrackingNumber) return {error: "Enter a tracking ID."};
    if (items.some(x => x.id !== id && x.trackingNumber.toLowerCase() === chosenTrackingNumber.toLowerCase())) {
      return {error: "That tracking ID is already in use. Choose another one."};
    }
    Object.assign(item, values, {trackingNumber: chosenTrackingNumber});
    saveAll(items);
    return {success: true};
  }
  return {getAll, add, update, remove, edit, statuses};
})();