/* ParcelWay shared shipment storage powered by Supabase. */
const ParcelData = (() => {
  const statuses = [
    "Shipment information received", "Package collected", "In transit",
    "Arrived at facility", "Out for delivery", "Delivered",
    "Delivery attempted", "Exception"
  ];

  function client() {
    if (!window.supabase || !window.PARCELWAY_SUPABASE_URL || !window.PARCELWAY_SUPABASE_ANON_KEY ||
        window.PARCELWAY_SUPABASE_URL.includes("PASTE_YOUR") || window.PARCELWAY_SUPABASE_ANON_KEY.includes("PASTE_YOUR")) {
      throw new Error("Supabase is not configured yet. Add your Project URL and anon/publishable key in js/supabase-config.js.");
    }
    if (!window._parcelWaySupabase) {
      window._parcelWaySupabase = window.supabase.createClient(window.PARCELWAY_SUPABASE_URL, window.PARCELWAY_SUPABASE_ANON_KEY);
    }
    return window._parcelWaySupabase;
  }

  function fromRow(row) {
    return { ...(row.shipment_data || {}), id: row.id, trackingNumber: row.tracking_number,
      status: row.status, currentLocation: row.current_location, progress: row.progress,
      history: row.history || [] };
  }

  async function getAll() {
    const { data, error } = await client().from("shipments").select("*").order("created_at", {ascending:false});
    if (error) throw error;
    return (data || []).map(fromRow);
  }

  async function findByTrackingNumber(trackingNumber) {
    const {data,error} = await client().rpc("lookup_shipment", {p_tracking_number:String(trackingNumber || "").trim()});
    if (error) throw error;
    return data && data.length ? fromRow(data[0]) : null;
  }

  async function add(shipment) {
    const db = client();
    const trackingNumber = String(shipment.trackingNumber || "").trim();
    if (!trackingNumber) return {error:"Enter a tracking ID."};
    const initialHistory = [{status:"Shipment information received", location:shipment.origin || "", note:"Shipment details have been registered.", date:new Date().toISOString()}];
    const row = {tracking_number:trackingNumber, shipment_data:shipment, status:"Shipment information received",
      current_location:shipment.origin || "", progress:0, history:initialHistory};
    const {data,error} = await db.from("shipments").insert(row).select("*").single();
    if (error) return {error: error.code === "23505" ? "That tracking ID is already in use. Choose another one." : error.message};
    return fromRow(data);
  }

  async function update(trackingNumber, status, location, note, progress) {
    const db = client();
    const {data:found,error:findError} = await db.from("shipments").select("*").ilike("tracking_number", String(trackingNumber).trim()).maybeSingle();
    if (findError) throw findError;
    if (!found) return false;
    const history = [{status, location, note:note || status, date:new Date().toISOString()}, ...(found.history || [])];
    const nextProgress = Number.isFinite(progress) ? Math.max(0,Math.min(100,progress)) : (status === "Delivered" ? 100 : status === "Out for delivery" ? 82 : found.progress || 0);
    const {error} = await db.from("shipments").update({status,current_location:location,progress:nextProgress,history}).eq("id",found.id);
    if (error) throw error;
    return true;
  }

  async function remove(id) {
    const {error} = await client().from("shipments").delete().eq("id",id);
    if (error) throw error;
  }

  async function edit(id, values) {
    const db = client();
    const trackingNumber = String(values.trackingNumber || "").trim();
    if (!trackingNumber) return {error:"Enter a tracking ID."};
    const {data:found,error:findError} = await db.from("shipments").select("*").eq("id",id).maybeSingle();
    if (findError) throw findError;
    if (!found) return {error:"Shipment not found."};
    const {data,error} = await db.from("shipments").update({tracking_number:trackingNumber,shipment_data:values}).eq("id",id).select("id").maybeSingle();
    if (error) return {error:error.code === "23505" ? "That tracking ID is already in use. Choose another one." : error.message};
    if (!data) return {error:"Shipment not found or you are not authorised to edit it."};
    return {success:true};
  }

  async function signIn(email,password) {
    const {data,error} = await client().auth.signInWithPassword({email,password});
    if (error) throw error;
    return data;
  }
  async function signOut() {
    const {error} = await client().auth.signOut();
    if (error) throw error;
  }
  async function getSession() {
    const {data,error} = await client().auth.getSession();
    if (error) throw error;
    return data.session;
  }
  return {getAll,findByTrackingNumber,add,update,remove,edit,signIn,signOut,getSession,statuses};
})();
