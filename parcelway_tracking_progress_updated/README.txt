PARCELWAY SHIPMENT TRACKING WEBSITE

Files
- index.html: public shipment tracking page
- admin.html: shipment management page
- css/style.css: website styling
- js/data.js: browser storage and shipment functions
- js/tracking.js: public tracking lookup
- js/admin.js: shipment registration and updates

OPEN IN VS CODE
1. Extract the ZIP file.
2. Open the extracted folder in Visual Studio Code.
3. Open index.html with Live Server (recommended), or open index.html in your browser.
4. Open admin.html to register shipments and update delivery statuses.

HOW TO USE
1. Open admin.html.
2. Choose and enter the tracking ID yourself, then enter the sender, recipient, origin, destination and dates.
3. Use the tracking ID you entered on index.html to view the shipment.
4. Whenever the package moves or reaches a new facility, open the status update form. Enter its tracking ID, choose the status, enter its new location and add a note, then save.
5. Repeat the update each day (or whenever the shipment changes location). The receiver will see the newest update and the full dated shipment history when they look up the tracking ID.
6. You can also edit the tracking ID later from the shipment's Edit action. Tracking IDs must be unique.

IMPORTANT TECHNICAL LIMITATION
Location updates are entered manually by the administrator; the website does not automatically GPS-track a vehicle or package. This version stores shipment records in the browser's LocalStorage. Records are available only in the same browser profile on the same device. It does not provide shared tracking across the internet, and the management page has no login protection. For a real public service where customers can track packages from any device, connect the pages to a secure server and database and protect the management area with authentication.

This is a standalone educational website template with independent ParcelWay branding. It is not affiliated with or endorsed by UPS or any other courier company.

Additional shipment information
The admin form now supports package description, shipment type, weight (kg), item quantity, dimensions (cm), shipping method, shipping cost in NGN, sender address and recipient address. These details appear on the public tracking result when a customer enters the tracking ID. Fields are optional; fill in the details that apply.
