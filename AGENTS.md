# Project architecture

- Keep meeting management separate from inventory, using database-validated application identity for manager writes, assignee-only stockkeeper reads, and immutable trigger-generated update history.

- Keep price intelligence read-only and derive it exclusively from inventory entry lots and their linked entry movements, so reporting never changes stock.
- Treat cancelled HTTP requests as client disconnects rather than application failures, so navigation cannot replace the app with an error page.
- Wrap entry/product-save database calls in the shared timeout helper and send a retry-stable idempotency key, so a hung request never locks the form and a retry never duplicates stock.
- Keep the HRJ integration a read-only bearer-key server route backed by a service-role-only SQL function over products flagged fornecido_hrj, so the partner never sees costs or other products.
- Derive the automatic minimum stock at read time from released-requisition consumption through the shared minimum-stock module with its own windowed query, so every screen agrees and no stored value goes stale or depends on history page limits.
- Keep the assistant integration a GET-only server route whose data comes from a STABLE SQL function, behind a hashed, Mestre-managed revocable key with every call logged, so the bot can never write and access is auditable.
- Enforce the read-only AI-assistant role in the database with a statement-level write-blocking trigger plus restrictive write policies on every public table (add both to each new table), so security-definer functions cannot bypass it; the UI only hides controls through the shared read-only helper and route allowlist.
