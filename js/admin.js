const $ = id => document.getElementById(id);
const form = $("shipmentForm");
const statusSelect = $("status");
let cachedShipments = [];

ParcelData.statuses.forEach(status => { const option=document.createElement("option"); option.value=status; option.textContent=status; statusSelect.appendChild(option); });
$("dispatchDate").value = new Date().toISOString().slice(0,10);

function safe(value) { return String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function showError(target,message) { target.textContent=message; target.style.color="#a33b2c"; target.hidden=false; }
function suggestedProgress(status) {
  return {"Shipment information received":0,"Package collected":20,"In transit":45,"Arrived at facility":58,"Out for delivery":82,"Delivered":100,"Delivery attempted":88,"Exception":50}[status] ?? 0;
}
function showProgressValue() { $("progressValue").textContent=`${$("progressPosition").value}%`; }
function setLoggedIn(isLoggedIn) { $("loginPanel").hidden=isLoggedIn; $("adminApp").hidden=!isLoggedIn; $("logoutButton").hidden=!isLoggedIn; }

async function render() {
  try {
    cachedShipments = await ParcelData.getAll();
    $("shipmentCount").textContent=cachedShipments.length;
    $("emptyState").hidden=cachedShipments.length>0;
    $("shipmentRows").innerHTML=cachedShipments.map(item=>`<tr><td>${safe(item.trackingNumber)}</td><td>${safe(item.recipient)}</td><td>${safe(item.destination)}</td><td>${safe(item.status || "Shipment information received")}</td><td><button class="table-action" data-edit="${safe(item.id)}">Edit</button><button class="table-action delete" data-delete="${safe(item.id)}">Delete</button></td></tr>`).join("");
  } catch(error) { showError($("dashboardMessage"),error.message || "Could not load shipments."); }
}

$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault(); const button=$("loginButton"); button.disabled=true; button.textContent="Signing in...";
  try { await ParcelData.signIn($("loginEmail").value.trim(),$("loginPassword").value); $("loginMessage").hidden=true; setLoggedIn(true); await render(); }
  catch(error) { showError($("loginMessage"),error.message || "Sign-in failed. Check your email and password."); }
  finally { button.disabled=false; button.textContent="Sign in"; }
});
$("logoutButton").addEventListener("click",async()=>{try{await ParcelData.signOut();setLoggedIn(false);}catch(error){showError($("dashboardMessage"),error.message);}});

form.addEventListener("submit",async e=>{
  e.preventDefault(); const button=$("saveShipment"); button.disabled=true;
  const values={trackingNumber:$("trackingId").value.trim(),sender:$("sender").value.trim(),recipient:$("recipient").value.trim(),origin:$("origin").value.trim(),destination:$("destination").value.trim(),dispatchDate:$("dispatchDate").value,estimatedDate:$("estimatedDate").value,packageDescription:$("packageDescription").value.trim(),packageType:$("packageType").value,weight:$("weight").value,quantity:$("quantity").value,senderAddress:$("senderAddress").value.trim(),recipientAddress:$("recipientAddress").value.trim()};
  const editingId=$("editingId").value;
  try {
    let result;
    if(editingId) result=await ParcelData.edit(editingId,values);
    else result=await ParcelData.add(values);
    if(result && result.error){showError($("generatedId"),result.error);return;}
    $("generatedId").style.color="#23734d"; $("generatedId").textContent=editingId?"Shipment details saved successfully.":`Shipment created. Tracking number: ${result.trackingNumber}`; $("generatedId").hidden=false;
    form.reset(); $("dispatchDate").value=new Date().toISOString().slice(0,10); $("editingId").value=""; $("formTitle").textContent="Register a shipment"; button.innerHTML='Create shipment <span>→</span>'; $("cancelEdit").hidden=true; await render();
  } catch(error){showError($("generatedId"),error.message || "Could not save shipment.");}
  finally{button.disabled=false;}
});

$("cancelEdit").addEventListener("click",()=>{form.reset();$("editingId").value="";$("dispatchDate").value=new Date().toISOString().slice(0,10);$("formTitle").textContent="Register a shipment";$("saveShipment").innerHTML='Create shipment <span>→</span>';$("cancelEdit").hidden=true;});
$("progressPosition").addEventListener("input",showProgressValue);
statusSelect.addEventListener("change",()=>{$("progressPosition").value=suggestedProgress(statusSelect.value);showProgressValue();});

$("updateForm").addEventListener("submit",async e=>{
  e.preventDefault(); const button=e.submitter || $("updateForm").querySelector("button[type=submit]"); button.disabled=true;
  try {const ok=await ParcelData.update($("updateTracking").value,statusSelect.value,$("currentLocation").value.trim(),$("statusNote").value.trim(),Number($("progressPosition").value));$("updateMessage").textContent=ok?"Shipment status updated successfully.":"Tracking number not found. Please check and try again.";$("updateMessage").style.color=ok?"#23734d":"#a33b2c";if(ok){$("updateForm").reset();$("progressPosition").value=0;showProgressValue();await render();}}
  catch(error){$("updateMessage").textContent=error.message || "Could not update shipment.";$("updateMessage").style.color="#a33b2c";}
  finally{button.disabled=false;}
});

$("shipmentRows").addEventListener("click",async e=>{
  const editId=e.target.dataset.edit, deleteId=e.target.dataset.delete;
  if(editId){const item=cachedShipments.find(x=>x.id===editId);if(!item)return;$("editingId").value=item.id;$("trackingId").value=item.trackingNumber||"";$("sender").value=item.sender||"";$("recipient").value=item.recipient||"";$("origin").value=item.origin||"";$("destination").value=item.destination||"";$("dispatchDate").value=item.dispatchDate||"";$("estimatedDate").value=item.estimatedDate||"";$("packageDescription").value=item.packageDescription||"";$("packageType").value=item.packageType||"";$("weight").value=item.weight||"";$("quantity").value=item.quantity||"";$("senderAddress").value=item.senderAddress||"";$("recipientAddress").value=item.recipientAddress||"";$("formTitle").textContent="Edit shipment details";$("saveShipment").textContent="Save changes";$("cancelEdit").hidden=false;window.scrollTo({top:0,behavior:"smooth"});}
  if(deleteId && confirm("Delete this shipment? This cannot be undone.")){try{await ParcelData.remove(deleteId);await render();}catch(error){showError($("dashboardMessage"),error.message || "Could not delete shipment.");}}
});

(async()=>{try{const session=await ParcelData.getSession();setLoggedIn(!!session);if(session)await render();}catch(error){setLoggedIn(false);showError($("loginMessage"),error.message || "Please configure the database connection first.");}})();
showProgressValue();
