const $ = id => document.getElementById(id);
const form = $("shipmentForm");
const statusSelect = $("status");
ParcelData.statuses.forEach(status => {
  const option = document.createElement("option");
  option.value = status; option.textContent = status; statusSelect.appendChild(option);
});
$("dispatchDate").value = new Date().toISOString().slice(0,10);

function safe(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function render() {
  const items = ParcelData.getAll();
  $("shipmentCount").textContent = items.length;
  $("emptyState").hidden = items.length > 0;
  $("shipmentRows").innerHTML = items.map(item => `<tr>
    <td>${safe(item.trackingNumber)}</td><td>${safe(item.recipient)}</td><td>${safe(item.destination)}</td><td>${safe(item.status || "Shipment information received")}</td>
    <td><button class="table-action" data-edit="${safe(item.id)}">Edit</button><button class="table-action delete" data-delete="${safe(item.id)}">Delete</button></td>
  </tr>`).join("");
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const values = {
    trackingNumber:$("trackingId").value.trim(),
    sender:$("sender").value.trim(), recipient:$("recipient").value.trim(),
    origin:$("origin").value.trim(), destination:$("destination").value.trim(),
    dispatchDate:$("dispatchDate").value, estimatedDate:$("estimatedDate").value,
    packageDescription:$("packageDescription").value.trim(), packageType:$("packageType").value,
    weight:$("weight").value, quantity:$("quantity").value,
    senderAddress:$("senderAddress").value.trim(), recipientAddress:$("recipientAddress").value.trim()
  };
  const editingId = $("editingId").value;
  if (editingId) {
    const result = ParcelData.edit(editingId, values);
    if (result && result.error) {
      $("generatedId").textContent = result.error;
      $("generatedId").hidden = false;
      $("generatedId").style.background = "#fff3f1";
      $("generatedId").style.color = "#a33b2c";
      return;
    }
    $("generatedId").style.background = "";
    $("generatedId").style.color = "";
    $("generatedId").hidden = true;
    $("formTitle").textContent = "Register a shipment";
    $("saveShipment").innerHTML = 'Create shipment <span>→</span>';
    $("cancelEdit").hidden = true;
    $("editingId").value = "";
  } else {
    const shipment = ParcelData.add(values);
    if (shipment.error) {
      $("generatedId").textContent = shipment.error;
      $("generatedId").hidden = false;
      $("generatedId").style.background = "#fff3f1";
      $("generatedId").style.color = "#a33b2c";
      return;
    }
    $("generatedId").style.background = "";
    $("generatedId").style.color = "";
    $("generatedId").textContent = `Shipment created. Tracking number: ${shipment.trackingNumber}`;
    $("generatedId").hidden = false;
  }
  form.reset();
  $("dispatchDate").value = new Date().toISOString().slice(0,10);
  const progressInput = $("progressPosition");
const progressValue = $("progressValue");
function suggestedProgress(status) {
  const positions = {
    "Shipment information received":0,
    "Package collected":20,
    "In transit":45,
    "Arrived at facility":58,
    "Out for delivery":82,
    "Delivered":100,
    "Delivery attempted":88,
    "Exception":50
  };
  return positions[status] ?? 0;
}
function showProgressValue() { progressValue.textContent = `${progressInput.value}%`; }
progressInput.addEventListener("input", showProgressValue);
statusSelect.addEventListener("change", () => {
  progressInput.value = suggestedProgress(statusSelect.value);
  showProgressValue();
});
$("status").addEventListener("change", () => {
  progressInput.value = suggestedProgress($("status").value);
  showProgressValue();
});
showProgressValue();
render();
});
$("cancelEdit").addEventListener("click", () => {
  form.reset(); $("editingId").value = ""; $("formTitle").textContent = "Register a shipment";
  $("saveShipment").innerHTML = 'Create shipment <span>→</span>'; $("cancelEdit").hidden = true;
});
$("updateForm").addEventListener("submit", e => {
  e.preventDefault();
  const ok = ParcelData.update($("updateTracking").value, $("status").value, $("currentLocation").value.trim(), $("statusNote").value.trim(), Number($("progressPosition").value));
  $("updateMessage").textContent = ok ? "Shipment status updated successfully." : "Tracking number not found. Please check and try again.";
  $("updateMessage").style.color = ok ? "#23734d" : "#a33b2c";
  if (ok) { $("updateForm").reset(); render(); }
});
$("shipmentRows").addEventListener("click", e => {
  const editId = e.target.dataset.edit;
  const deleteId = e.target.dataset.delete;
  const items = ParcelData.getAll();
  if (editId) {
    const item = items.find(x => x.id === editId);
    if (!item) return;
    $("editingId").value = item.id;
    $("trackingId").value = item.trackingNumber || "";
    $("sender").value = item.sender || ""; $("recipient").value = item.recipient || "";
    $("origin").value = item.origin || ""; $("destination").value = item.destination || "";
    $("dispatchDate").value = item.dispatchDate || ""; $("estimatedDate").value = item.estimatedDate || "";
    $("packageDescription").value = item.packageDescription || ""; $("packageType").value = item.packageType || "";
    $("weight").value = item.weight || ""; $("quantity").value = item.quantity || "";
    $("senderAddress").value = item.senderAddress || "";
    $("recipientAddress").value = item.recipientAddress || "";
    $("formTitle").textContent = "Edit shipment details";
    $("saveShipment").textContent = "Save changes"; $("cancelEdit").hidden = false;
    window.scrollTo({top:0, behavior:"smooth"});
  }
  if (deleteId && confirm("Delete this shipment? This cannot be undone.")) {
    ParcelData.remove(deleteId); const progressInput = $("progressPosition");
const progressValue = $("progressValue");
function suggestedProgress(status) {
  const positions = {
    "Shipment information received":0,
    "Package collected":20,
    "In transit":45,
    "Arrived at facility":58,
    "Out for delivery":82,
    "Delivered":100,
    "Delivery attempted":88,
    "Exception":50
  };
  return positions[status] ?? 0;
}
function showProgressValue() { progressValue.textContent = `${progressInput.value}%`; }
progressInput.addEventListener("input", showProgressValue);
statusSelect.addEventListener("change", () => {
  progressInput.value = suggestedProgress(statusSelect.value);
  showProgressValue();
});
$("status").addEventListener("change", () => {
  progressInput.value = suggestedProgress($("status").value);
  showProgressValue();
});
showProgressValue();
render();
  }
});
render();