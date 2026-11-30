# Lakbay — travel marketplace + Lakbay Desk CRM (demo)

A working prototype that combines two kinds of software in one system:

| Part | Who uses it | What it does |
|---|---|---|
| **Lakbay** (`index.html`) | Customers | Browse tours and activities, see prices per date, book with a cart and checkout, get QR vouchers, cancel, review, earn points, wishlist, group-trip requests, help chat |
| **Lakbay Desk** (`desk.html`) | Staff | Contacts, companies, deals pipeline, tasks, support tickets, bookings, product catalog, promo codes, email campaigns, lists, forms, automated workflows, reports |

Both share one data store (`js/store.js`). A booking, form or chat on the marketplace immediately creates or updates the contact, timeline, tickets and workflows in the Desk.

**Demo only:** all data is sample data saved in the browser (localStorage). There are no real payments and no real emails.

Demo logins
- Customer: `juan@demo.lakbay` / `Juan2026!`
- Desk: `owner@demo.lakbay` / `Owner2026!`, `sales@demo.lakbay` / `Sales2026!`, `support@demo.lakbay` / `Support2026!`, `marketing@demo.lakbay` / `Market2026!`

Run locally: `python -m http.server 8840` and open http://localhost:8840/

Photos: Wikimedia Commons (free licenses), credits on the site's Photo credits page.
