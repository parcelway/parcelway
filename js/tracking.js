const trackingInput = document.getElementById("trackingNumber");
const trackButton = document.getElementById("trackButton");
const message = document.getElementById("lookupMessage");
const results = document.getElementById("results");
const resultArea = document.getElementById("shipmentResult");
document.getElementById("year").textContent = new Date().getFullYear();

function formatDate(value) {
  if (!value) return "Not available";
  const date = new Date(value + (String(value).length === 10 ? "T12:00:00" : ""));
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", {year:"numeric", month:"short", day:"numeric"});
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function track() {
  const code = trackingInput.value.trim();
  message.textContent = "";
  if (!code) { message.textContent = "Please enter a tracking number."; trackingInput.focus(); return; }
  trackButton.disabled = true;
  trackButton.textContent = "Searching...";
  try {
    const shipment = await ParcelData.findByTrackingNumber(code);
    if (!shipment) {
      message.textContent = "We couldn't find a shipment with that tracking number. Please check it and try again.";
      results.hidden = true;
      return;
    }
    const history = (shipment.history || []).slice().sort((a,b) => new Date(b.date)-new Date(a.date));
    const status = shipment.status || "Shipment information received";
    const statusProgress = {"Shipment information received":0,"Package collected":20,"In transit":45,"Arrived at facility":58,"Out for delivery":82,"Delivered":100,"Delivery attempted":88,"Exception":50};
    const progress = Math.max(0, Math.min(100, Number.isFinite(Number(shipment.progress)) ? Number(shipment.progress) : (statusProgress[status] ?? 0)));
    const milestones = [{label:"Ordered",point:0},{label:"Shipped",point:33.333},{label:"Out for delivery",point:66.667},{label:"Delivered",point:100}];
    const activeMilestone = milestones.reduce((current,stage,index) => progress >= stage.point ? index : current,0);
    resultArea.innerHTML = `
      <div class="shipment-card">
        <div class="shipment-top"><div><small>TRACKING NUMBER</small><div class="tracking-code">${escapeHTML(shipment.trackingNumber)}</div></div><span class="status-pill">${escapeHTML(status)}</span></div>
        <div class="delivery-progress"><h2>${escapeHTML(status)}</h2><div class="progress-visual" role="img" aria-label="Shipment progress: ${Math.round(progress)} percent"><div class="progress-rail"><div class="progress-fill" style="width:${progress}%"></div></div>${milestones.map((stage,index) => `<div class="progress-stage ${progress >= stage.point ? "completed" : ""} ${index === activeMilestone ? "current" : ""}" style="left:${stage.point}%"><span class="progress-dot">${progress >= stage.point ? "✓" : ""}</span><span class="progress-label">${stage.label}</span></div>`).join("")}</div></div>
        <div class="shipment-summary">
          <div><span class="detail-label">SHIPMENT DATE</span><div class="detail-value">${formatDate(shipment.dispatchDate)}</div></div><div><span class="detail-label">ESTIMATED DELIVERY</span><div class="detail-value">${formatDate(shipment.estimatedDate)}</div></div>
          <div><span class="detail-label">SENDER</span><div class="detail-value">${escapeHTML(shipment.sender)}</div></div><div><span class="detail-label">RECIPIENT</span><div class="detail-value">${escapeHTML(shipment.recipient)}</div></div>
        </div>
        <div class="package-details"><h3>Package details</h3><div class="package-grid">
          <div><span class="detail-label">DESCRIPTION</span><div class="detail-value">${escapeHTML(shipment.packageDescription || "Not provided")}</div></div><div><span class="detail-label">SHIPMENT TYPE</span><div class="detail-value">${escapeHTML(shipment.packageType || "Not provided")}</div></div>
          <div><span class="detail-label">WEIGHT</span><div class="detail-value">${shipment.weight ? escapeHTML(shipment.weight) + " kg" : "Not provided"}</div></div><div><span class="detail-label">NUMBER OF ITEMS</span><div class="detail-value">${escapeHTML(shipment.quantity || "Not provided")}</div></div>
        </div><div class="address-grid"><div><span class="detail-label">SENDER ADDRESS</span><div class="detail-value">${escapeHTML(shipment.senderAddress || "Not provided")}</div></div><div><span class="detail-label">RECIPIENT ADDRESS</span><div class="detail-value">${escapeHTML(shipment.recipientAddress || "Not provided")}</div></div></div></div>
        <div class="shipment-body"><div><h3>Shipment route</h3><div class="route"><span class="route-marker"></span><div><strong>${escapeHTML(shipment.origin)}</strong><p>Origin</p></div></div><div class="route"><span class="route-marker"></span><div><strong>${escapeHTML(shipment.destination)}</strong><p>Destination</p></div></div><div class="route"><span class="detail-label">LATEST LOCATION</span><div class="detail-value">${escapeHTML(shipment.currentLocation || shipment.origin)}</div></div></div>
        <div><h3>Shipment progress</h3><div class="timeline">${history.map(item => `<div class="timeline-item"><strong>${escapeHTML(item.status)}</strong><p>${escapeHTML(item.location)}${item.note ? " — " + escapeHTML(item.note) : ""}</p><time>${new Date(item.date).toLocaleString()}</time></div>`).join("")}</div></div></div>
      </div>`;
    results.hidden = false;
    results.scrollIntoView({behavior:"smooth",block:"start"});
  } catch (error) {
    message.textContent = error.message || "We could not load shipment information. Please try again.";
  } finally {
    trackButton.disabled = false;
    trackButton.innerHTML = 'Track <span>→</span>';
  }
}
trackButton.addEventListener("click",track);
trackingInput.addEventListener("keydown",e => {if(e.key === "Enter") track();});
document.getElementById("trackAnother").addEventListener("click",() => {trackingInput.value="";message.textContent="";results.hidden=true;document.getElementById("track").scrollIntoView({behavior:"smooth"});trackingInput.focus();});
