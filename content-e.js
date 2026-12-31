window.CONTENT_E = [
  {
    "id": "m19",
    "num": 19,
    "title": "Architect Decisions & Trade-offs",
    "tagline": "Decide with numbers, write it down, and change systems without downtime",
    "icon": "⚖",
    "lessons": [
      {
        "id": "m19l1",
        "title": "ADR, TOGAF and Domain-Driven Design for Data",
        "mins": 12,
        "goal": "Record architecture decisions so a team can defend them years later, and model data around business domains, not tables.",
        "tanglish": "Decision edutha, yen eduthom-nu ezhudhi vaikkanum. Domain purinja dhaan correct table varum.",
        "body": [
          "An architect is not paid for knowing tools. An architect is paid for making decisions under uncertainty, with cost, risk and time limits, and for making those decisions clear enough that another engineer can follow, challenge or reverse them later. Three habits separate senior engineers from architects: writing decisions down, seeing the whole enterprise, and modelling the business domain before modelling tables.",
          "## ADR: Architecture Decision Record",
          "An ADR is a short document, usually 1 to 2 pages, stored in the code repository next to the code it affects. It answers five questions: what is the context, what did we decide, what alternatives did we reject and why, what are the consequences good and bad, and how will we know if this decision was wrong. Keep ADRs numbered and never edit history: if a decision changes, write a new ADR that supersedes the old one.",
          "- Title and status: ADR-014 Use PostgreSQL row-level security for tenant isolation. Status: Accepted, 2027-01-15.",
          "- Context: 400 tenants, largest tenant 8 percent of rows, team of 6, no dedicated DBA, compliance asks for tenant data separation proof.",
          "- Decision: shared tables with tenant_id on every row plus row-level security policies enforced in the database.",
          "- Alternatives rejected: database-per-tenant (400 databases, backup and migration cost too high for team size); schema-per-tenant (migration fan-out 400 times per release).",
          "- Consequences: cheapest to operate, one migration path; risk is a missing policy leaking data, so every table gets a policy test in CI.",
          "- Review trigger: revisit if one tenant passes 25 percent of total load or a regulator demands physical isolation.",
          "That last line, the review trigger, is the architect touch. A decision without a revisit condition becomes religion. A decision with a number attached becomes engineering.",
          "## TOGAF basics, without the ceremony",
          "TOGAF is an enterprise architecture framework. You do not need its full process or certification to use its best idea: separate architecture into four domains and check each one before you build. Business architecture: what capability and process does this serve, who owns it. Data architecture: what entities, ownership, quality and retention. Application architecture: which systems create, read and change the data. Technology architecture: compute, storage, network, security controls. Most failed data projects are strong in technology and weak in business ownership: a lake nobody owns, a pipeline nobody trusts.",
          "- Practical TOGAF habit 1: for every dataset, name a business owner, not only a technical owner.",
          "- Practical TOGAF habit 2: draw current state and target state on one page each; the gap between them is your roadmap.",
          "- Practical TOGAF habit 3: keep a principles list, for example data is captured once at source, APIs over direct table access between teams, every PII field has a retention rule.",
          "## Domain-Driven Design for data",
          "Domain-Driven Design (DDD) says model software around the business domain, in the language the business uses. Three ideas matter most for data architects. First, ubiquitous language: one word, one meaning, everywhere: in meetings, code, table names and dashboards. If sales says customer, support says account and billing says payer for three different things, name three different things. Second, bounded context: a boundary inside which a model and its words are consistent. Orders, Payments and Inventory are separate contexts; each owns its data and publishes events to the others instead of sharing tables. Third, aggregate: a cluster of data that must change together under one consistency rule, with one root entity controlling access. An Order aggregate contains its order lines; you never update a line without going through the order, because the total must always equal the sum of lines.",
          "DDD changes table design directly. One giant customer table used by 9 teams becomes: Identity context owns login and profile, Billing context owns payer and tax details, Support context owns tickets and satisfaction. They share a customer_id reference and exchange events like CustomerEmailChanged. Each context can change its internal tables without breaking the other eight. The price is eventual consistency between contexts and more integration work. That price is worth paying only where teams and change rates are truly independent; for a 3-person team, one well-modelled database with clear modules usually wins."
        ],
        "example": "Example decision, fully worked: a SaaS product with 400 tenants and 2 TB of data must choose tenant isolation before signing a bank customer. ADR-014 records shared tables plus row-level security, with policy tests in CI and a review trigger at 25 percent single-tenant load. Six months later the bank asks for physical isolation. Because the ADR exists, the team does not debate from memory: they check the trigger, find the bank would be 30 percent of load, and write ADR-021 moving only large regulated tenants to dedicated databases, keeping the rest shared. Total debate time: one meeting, because context and numbers were already written.",
        "table": {
          "head": [
            "Tool",
            "Question it answers",
            "Output you keep"
          ],
          "rows": [
            [
              "ADR",
              "Why did we choose this, and when do we revisit?",
              "Numbered 1-2 page record in the repo"
            ],
            [
              "TOGAF domains",
              "Did we check business, data, application and technology?",
              "One-page current and target state"
            ],
            [
              "Bounded context",
              "Where does this model and its language stop being valid?",
              "Context map with owned data and events"
            ],
            [
              "Aggregate",
              "What must change together, atomically?",
              "Root entity plus its consistency rules"
            ],
            [
              "Ubiquitous language",
              "Does one word mean one thing everywhere?",
              "Shared glossary used in code and tables"
            ]
          ]
        },
        "code": "-- Aggregate rule in SQL: order total must always equal sum of lines.\n-- Enforce inside one transaction through the root (orders).\nBEGIN;\nUPDATE orders SET status = 'CONFIRMED' WHERE order_id = 9001;\nINSERT INTO order_lines (order_id, sku, qty, price) VALUES (9001, 'SKU-77', 2, 499.00);\nUPDATE orders SET total = (SELECT SUM(qty*price) FROM order_lines WHERE order_id = 9001)\nWHERE order_id = 9001;\nCOMMIT;",
        "mistakes": [
          "Decisions live in chat threads and senior memory, so every new joiner re-opens settled debates and nobody can prove why a risky choice was made.",
          "One shared customer table for every team, so a small change for support breaks billing reports and nobody dares to refactor.",
          "Using TOGAF or DDD as heavy ceremony on a small product, spending weeks on diagrams while the actual data quality problem stays untouched."
        ],
        "architect": "Trade-off: documentation and domain boundaries cost speed today and buy changeability tomorrow. Write ADRs only for decisions that are expensive to reverse: database choice, tenancy model, consistency model, vendor lock-in. Draw bounded contexts only where teams or change rates differ. The architect skill is choosing which decisions deserve this weight, and letting the rest stay light.",
        "quiz": [
          {
            "q": "An ADR says revisit shared-table tenancy if one tenant passes 25 percent of load. A new tenant will be 30 percent. Best action?",
            "options": [
              "Ignore the ADR, it is only documentation",
              "Write a new ADR that supersedes the old one, using the trigger as evidence",
              "Edit the old ADR to change 25 to 40",
              "Move every tenant to a dedicated database immediately"
            ],
            "answer": 1,
            "why": "The trigger fired, so the decision is due for review. History is never edited; a new ADR supersedes the old one, possibly for large tenants only."
          },
          {
            "q": "Orders, Payments and Inventory each own their tables and exchange events. This is mainly which DDD idea?",
            "options": [
              "Ubiquitous language",
              "Aggregate",
              "Bounded context",
              "Eventual consistency"
            ],
            "answer": 2,
            "why": "Each area has its own model, language and data ownership with explicit boundaries: that is a bounded context."
          },
          {
            "q": "Which decision most deserves a written ADR?",
            "options": [
              "Variable naming style in one service",
              "Choosing database-per-tenant versus shared tables for 400 tenants",
              "Which chart colour the dashboard uses",
              "The order of columns in a small lookup table"
            ],
            "answer": 1,
            "why": "ADRs are for expensive-to-reverse decisions with cost and risk consequences, like the tenancy model."
          }
        ]
      },
      {
        "id": "m19l2",
        "title": "Multi-Tenancy and Zero-Downtime Schema Change",
        "mins": 13,
        "goal": "Choose a tenancy model with cost math, and change live schemas using expand-contract without downtime.",
        "tanglish": "Tenant ellarukkum thani veedu venuma, illa orey building-la thani room podhuma? Cost kanakku paathu decide pannunga.",
        "body": [
          "Multi-tenancy means many customers (tenants) share one product. The data question is how strongly their data is separated. There are three classic models, and the right answer depends on tenant count, tenant size spread, compliance and team size, not on fashion.",
          "## The three tenancy models",
          "- Shared table plus tenant_id: every row carries tenant_id; row-level security (RLS) policies in the database enforce that a query only sees its own tenant rows. One schema, one migration, cheapest to run.",
          "- Schema-per-tenant: one database, one schema per tenant, same table shapes repeated. Better isolation and per-tenant backup restore, but every migration runs N times and connection and catalog overhead grows.",
          "- Database-per-tenant: full physical isolation, per-tenant tuning, backup, region and encryption keys. Highest cost and operational load; justified by regulation or very large tenants.",
          "## Noisy neighbour and cost math",
          "The shared model risk is the noisy neighbour: one tenant running a heavy report slows everyone. Mitigations: per-tenant rate limits, query timeouts, separate read replica for reporting, and resource quotas. Now the math. Say 1,000 tenants, average 2 GB each, total 2 TB. Shared model: one database cluster at roughly 800 dollars a month plus replica. Schema-per-tenant: same cluster, but a migration touching 40 tables runs 1,000 times; at 2 seconds each that is about 33 minutes of careful rollout tooling. Database-per-tenant: even a small managed instance at 50 dollars a month times 1,000 is 50,000 dollars a month, before backup, monitoring and upgrade labour. That is why most SaaS starts shared and offers dedicated databases only as a paid enterprise tier, priced to cover the real cost.",
          "A hybrid is often the architect answer: shared tables for the long tail, dedicated database for the top few regulated or huge tenants, one application code path that routes by tenant. You pay complexity once, in the routing layer, instead of paying isolation cost for everyone.",
          "## Zero-downtime schema change: expand-contract",
          "Production schemas must change while old and new code run at the same time, during rolling deploys. The safe pattern is expand-contract, also called parallel change. Phase 1, expand: add the new column or table in a backward-compatible way; old code ignores it. Phase 2, backfill: fill old rows in small batches, for example 5,000 rows per batch with a short sleep, watching replication lag. Phase 3, dual-read or dual-write: new code writes both old and new places, reads new with fallback to old, so either version of the app stays correct. Phase 4, contract: after all old code is gone and verification passes, drop the old column in a later release.",
          "- Additive changes are safe: new nullable column, new table, new index built concurrently.",
          "- Dangerous changes: renaming a column in place, changing a type in place, adding NOT NULL without a default and backfill, dropping a column still read by running code.",
          "- Rename example: add new_name, dual-write both, backfill, switch reads, then drop old_name next release. Four small steps, zero downtime.",
          "Backfill discipline matters at scale. Updating 80 million rows in one transaction creates huge locks, WAL volume and replica lag. Batch by primary key range, commit each batch, throttle when replica lag passes, say, 5 seconds, and make the job resumable and idempotent so a crash restarts safely."
        ],
        "example": "Numbers example: a orders table has 80 million rows. Product wants customer_email copied onto orders for faster support search. Expand: add nullable column, instant. Backfill in batches of 5,000: 16,000 batches; at 10 batches per second that is about 27 minutes with low lag. Dual-write in application code for one release. Verify: count rows where email is null and order is newer than the cutover; expect zero. Contract next week: add NOT NULL if truly required, using a validated check constraint to avoid a long lock. Total user-visible downtime: zero.",
        "table": {
          "head": [
            "Model",
            "Isolation",
            "Cost at 1,000 tenants",
            "Main risk"
          ],
          "rows": [
            [
              "Shared table + tenant_id + RLS",
              "Logical, policy-enforced",
              "Lowest: one cluster",
              "Missing policy leaks data; noisy neighbour"
            ],
            [
              "Schema-per-tenant",
              "Medium, per-schema",
              "Medium: migration fan-out",
              "1,000x migrations, catalog bloat"
            ],
            [
              "Database-per-tenant",
              "Physical, strongest",
              "Highest: ~50 dollars x 1,000 = 50,000/month",
              "Operations load, upgrade labour"
            ],
            [
              "Hybrid",
              "Shared tail + dedicated top tenants",
              "Controlled",
              "Routing complexity"
            ]
          ]
        },
        "code": "-- Shared-table tenancy with row-level security (PostgreSQL)\nALTER TABLE orders ENABLE ROW LEVEL SECURITY;\nCREATE POLICY tenant_isolation ON orders\n  USING (tenant_id = current_setting('app.tenant_id')::bigint);\n-- App sets this per connection/transaction after login:\n-- SET app.tenant_id = '42';\n-- Expand phase of a zero-downtime change (additive, safe):\nALTER TABLE orders ADD COLUMN customer_email text;  -- nullable, no rewrite",
        "mistakes": [
          "Filtering by tenant_id only in application code, with no database policy, so one forgotten WHERE clause leaks another tenant data.",
          "Renaming or dropping a column in the same deploy that stops using it, while old app instances are still running and now crash.",
          "Backfilling tens of millions of rows in one giant UPDATE, causing locks, replica lag and a self-inflicted outage."
        ],
        "architect": "Trade-off: stronger isolation buys compliance and blast-radius control, and costs money plus operational hours every single month. Expand-contract buys zero downtime and costs extra releases and temporary duplicate data. Architects choose isolation per tenant segment, not per ideology, and treat schema change as a multi-release process whenever the table is large or the service cannot stop.",
        "quiz": [
          {
            "q": "1,000 tenants, small average size, team of 5, no physical-isolation regulation. Best default tenancy model?",
            "options": [
              "Database-per-tenant for maximum safety",
              "Shared tables with tenant_id plus row-level security and policy tests",
              "Schema-per-tenant because it sounds balanced",
              "One table per tenant created by hand"
            ],
            "answer": 1,
            "why": "Shared tables with enforced RLS give the lowest cost and one migration path; dedicated databases at 1,000 tenants would cost roughly 50,000 dollars a month."
          },
          {
            "q": "You must rename column cust_name to customer_name on a live table with rolling deploys. Correct sequence?",
            "options": [
              "Rename it directly; deploys are fast",
              "Add customer_name, dual-write, backfill, switch reads, drop cust_name in a later release",
              "Drop cust_name and add customer_name in one migration",
              "Stop the service for a weekend"
            ],
            "answer": 1,
            "why": "This is expand-contract: additive change first, backfill and dual-write while old and new code coexist, contract only after old code is gone."
          },
          {
            "q": "Backfilling 80 million rows: which approach protects production?",
            "options": [
              "One UPDATE for all rows so it finishes in a single transaction",
              "Batched updates by key range, throttled on replica lag, resumable and idempotent",
              "Delete and reinsert the whole table",
              "Turn off replication during the backfill"
            ],
            "answer": 1,
            "why": "Small committed batches avoid long locks and WAL spikes, and throttling keeps replicas healthy."
          }
        ]
      },
      {
        "id": "m19l3",
        "title": "Migration Strategies and Honest Benchmarking",
        "mins": 13,
        "goal": "Move a live system to a new platform safely, and read benchmark and latency numbers like an architect.",
        "tanglish": "Veedu maathuradhu pola dhaan migration — pazhaya veetla irundhukitte pudhu veedu ready pannanum, porul ellam vandhudha-nu check pannanum.",
        "body": [
          "Migration is where architecture meets reality: the old system keeps taking writes while you build its replacement. Four strategies cover most cases, and choosing wrongly is expensive.",
          "## Four migration strategies",
          "- Big-bang cutover: freeze writes, copy everything, switch. Simple, but downtime grows with data size; acceptable only for small systems or planned maintenance windows.",
          "- Strangler fig: put a routing layer in front, move one feature or one slice of traffic at a time to the new system, until the old system has nothing left and is switched off. Low risk, longer programme.",
          "- Dual-write: application writes to old and new stores together, then reads switch over. Looks easy, hides dangers below.",
          "- CDC migration: change data capture streams every insert, update and delete from the old database log into the new store in near real time. Bulk-load history first, then let CDC catch up until lag is seconds, then cut over in a short window.",
          "## Dual-write dangers",
          "Dual-write has no atomicity across two systems. If the first write succeeds and the second fails, data diverges silently. Retries can apply writes twice or out of order. Two writers with different clocks and rules create conflicts nobody designed for. If you must dual-write, add an outbox table in the source transaction and a reliable relay, idempotent consumers keyed by event id, and a reconciliation job that compares both sides and repairs differences. In most database migrations, CDC from the transaction log is safer than application dual-write because the log is the single ordered truth.",
          "## Backfill verification: prove it, do not hope",
          "- Row counts per table and per partition or day, source versus target.",
          "- Checksums: hash of key columns per chunk, for example sum of hash(id, amount, status) per 100,000-row range, compared both sides.",
          "- Aggregate reconciliation: total money, count by status, min and max timestamps must match exactly for financial data.",
          "- Sample deep-check: random 1,000 records compared field by field, plus targeted checks on edge cases like nulls, time zones and deleted rows.",
          "- Lag and cutover rehearsal: measure CDC lag under peak load, rehearse the cutover and the rollback with timings before the real night.",
          "## Benchmarking without fooling yourself",
          "TPC-C models online transaction processing: many small orders, payments and stock checks; results are in transactions per minute. TPC-H models analytical queries: large scans, joins and aggregations over decision-support data; results are in query throughput and power scores. They answer different questions. A database great at TPC-H scans may be mediocre at TPC-C point writes, and vendor numbers use tuned hardware and settings you will not run. Use benchmarks to shortlist, then load test with your own data shape, your own queries and your own peak pattern.",
          "## Latency percentiles and the tail at scale",
          "Averages hide pain. Report p50 (median), p95 and p99 latency. If p50 is 40 ms and p99 is 900 ms, one in a hundred requests is slow. At scale that tail dominates: a page making 20 backend calls, each with p99 of 900 ms, has roughly an 18 percent chance that at least one call hits the tail, so nearly one in five pages feels slow even though every service reports a fine average. This is the tail at scale. Architect responses: set latency budgets per hop, use timeouts and hedged or retried requests carefully, cache hot reads, and judge systems by p99 under peak load, not by average on an empty test box."
        ],
        "example": "Migration example with numbers: 1.2 TB orders database, 900 writes per second at peak, allowed downtime 5 minutes. Big-bang copy at 200 MB per second needs about 100 minutes: too long. Plan: bulk load over a weekend, CDC streaming with lag under 3 seconds at peak, verification by per-day row counts and chunk checksums, reconciliation of payment totals to the paisa. Cutover: stop writes, wait for lag zero (under 10 seconds), run smoke checks, switch reads, keep old system read-only for 7 days as rollback insurance. Actual write freeze: about 2 minutes.",
        "table": {
          "head": [
            "Strategy",
            "Downtime",
            "Main risk",
            "Best for"
          ],
          "rows": [
            [
              "Big-bang",
              "Hours, grows with size",
              "Long freeze, one-shot failure",
              "Small systems, maintenance window OK"
            ],
            [
              "Strangler fig",
              "Near zero per slice",
              "Long programme, routing complexity",
              "Replacing a large application gradually"
            ],
            [
              "Dual-write",
              "Low",
              "Silent divergence, no atomicity",
              "Short bridges with outbox + reconciliation"
            ],
            [
              "CDC migration",
              "Minutes at cutover",
              "Log access, schema mapping, lag",
              "Database platform moves with live writes"
            ]
          ]
        },
        "code": "-- Chunk checksum verification (run on source and target, compare)\nSELECT (id / 100000) AS chunk,\n       COUNT(*) AS rows_in_chunk,\n       SUM(hashtext(id::text || amount::text || status)) AS checksum\nFROM orders\nGROUP BY chunk ORDER BY chunk;\n-- Any chunk with different count or checksum = investigate before cutover.",
        "mistakes": [
          "Declaring migration success because row counts match, while amounts, statuses or time zones silently differ.",
          "Application dual-write with no outbox, no idempotency and no reconciliation, so divergence is discovered by customers weeks later.",
          "Choosing a database from vendor TPC numbers or average latency on an empty system, instead of p99 under your own peak load."
        ],
        "architect": "Trade-off: strangler fig and CDC cost more engineering weeks and buy small, reversible steps; big-bang is cheap to plan and concentrates all risk into one night. Benchmarks buy comparability and cost realism. The architect spends effort proportional to blast radius: money data and 24x7 traffic earn rehearsals, checksums and rollback plans; a small internal tool earns a maintenance window.",
        "quiz": [
          {
            "q": "A page makes 20 backend calls. Each has p99 latency 900 ms. Roughly how often does a page hit at least one tail call?",
            "options": [
              "About 1 percent",
              "About 18 percent",
              "About 50 percent",
              "Never, averages cancel out"
            ],
            "answer": 1,
            "why": "Chance none hits the tail is 0.99^20, about 82 percent, so about 18 percent of pages hit at least one slow call: the tail at scale."
          },
          {
            "q": "Which verification best proves a payments migration is correct?",
            "options": [
              "Row counts match",
              "Row counts, chunk checksums and money totals by status all match exactly",
              "The new dashboard looks similar",
              "No errors appeared in logs"
            ],
            "answer": 1,
            "why": "Counts alone miss changed values. Checksums catch field differences and aggregate money reconciliation proves financial correctness."
          },
          {
            "q": "Why is CDC usually safer than application dual-write for a database move?",
            "options": [
              "CDC is always free",
              "The transaction log is one ordered source of truth; dual-write can half-fail and diverge silently",
              "Dual-write needs no code",
              "CDC removes the need for verification"
            ],
            "answer": 1,
            "why": "Dual-write has no cross-system atomicity, so partial failures diverge. CDC replays the committed log in order, then you still verify."
          }
        ]
      },
      {
        "id": "m19l4",
        "title": "Capacity, FinOps, Data SRE, Security and Build vs Buy",
        "mins": 14,
        "goal": "Model cost with real math, run data like a product with SLOs, design security in layers, and score build versus buy honestly.",
        "tanglish": "Cost kanakku, reliability kanakku, security — moonume architect oda daily velai. Kanakku illama decision illa.",
        "body": [
          "Architects who cannot do cost and capacity math get overruled by finance; architects who cannot do reliability and security get overruled by incidents. This lesson ties the four together.",
          "## Capacity and cost modelling (FinOps)",
          "Model three meters: storage, compute and data movement (egress). Example: an events pipeline takes 50 million events a day, average 1 KB each. Raw ingest is 50 GB a day, about 18 TB a year before compression; columnar compression at roughly 8x brings stored size near 2.3 TB a year. Object storage at about 0.023 dollars per GB-month costs roughly 53 dollars a month for that year of data. Compute: a streaming job running 24x7 on 8 vCPU might cost about 700 dollars a month, while the same work as an hourly batch might cost 120 dollars. Egress is the silent killer: sending 5 TB a month out to another cloud or region at about 0.09 dollars per GB is about 450 dollars a month, often more than storage. FinOps habits: tag every resource with owner and product, review unit cost such as cost per 1,000 orders weekly, set budget alerts at 50, 80 and 100 percent, and delete or archive data by retention policy instead of keeping everything hot forever.",
          "- Capacity rule: design for peak, budget for average, and know the ratio. If peak is 6x average, autoscaling or queue-based smoothing is not optional.",
          "- Storage tiers: hot for days, warm for months, cold archive for years; price differences are often 5x to 20x between tiers.",
          "## Data SRE and observability",
          "Treat data pipelines like production services. Define SLOs (service level objectives) on four signals: freshness (data no older than 15 minutes, 99 percent of the time), volume (row count within expected band; a sudden 40 percent drop means an upstream break), schema (no unannounced breaking changes), and distribution (null rate, distinct values and averages within bounds; a status column suddenly 90 percent one value signals a bug). An error budget turns SLOs into decisions: if freshness SLO is 99 percent monthly, you may burn 1 percent, about 7 hours; when the budget is nearly spent, stop risky changes and fix reliability first. Alert on symptoms users feel, like stale dashboards, not only on job failures, and give every pipeline an owner and a runbook.",
          "## Security architecture",
          "- Encryption in transit: TLS everywhere, including service to service inside the network.",
          "- Encryption at rest: disks and object storage encrypted by default; this stops stolen-media attacks, not application-level leaks.",
          "- KMS envelope encryption: a key management service holds a master key; each dataset or tenant gets a data key encrypted by the master. Rotating the master re-wraps data keys without re-encrypting terabytes. Per-tenant keys also enable crypto-shredding: delete the tenant key and their backups become unreadable, which helps erasure requests.",
          "- Tokenization versus masking: tokenization replaces a sensitive value like a card number with a random token, original kept in a vault, reversible only through the vault with audit. Masking shows part of the value, like card ending 4321, and is not reversible; use masking for display, tokenization when the real value is still needed by payment flows.",
          "- Row-level security: database policies enforce tenant and role access even if application code forgets a filter; combine with column-level grants for salary or health fields, audit logs on sensitive reads, and least-privilege service accounts per pipeline.",
          "## Build versus buy scorecard",
          "Score each option 1 to 5 with weights agreed before vendor demos: fit to requirements, total cost over 3 years including people, time to value, operational burden, security and compliance, lock-in and exit cost, and team skill fit. Multiply, total, and also write the kill criteria: what fact would make you reverse this choice. Buying wins for undifferentiated heavy lifting like payments, auth and email delivery. Building wins when the capability is your core advantage or data rules are unusual. The most common architect error is comparing vendor licence price against zero, forgetting that building includes on-call, upgrades and the roadmap you will not ship while maintaining it."
        ],
        "example": "FinOps example: a team keeps 40 TB in hot warehouse storage at about 0.04 dollars per GB-month, roughly 1,600 dollars a month. Analysis shows 85 percent is older than 13 months and queried twice a year. Moving that to cold archive at about 0.004 dollars per GB-month cuts that part from about 1,360 to about 136 dollars, saving roughly 14,700 dollars a year, with a documented restore time of hours for audit queries. Same data, same compliance, one retention decision.",
        "table": {
          "head": [
            "Decision area",
            "Key number to know",
            "Typical trap"
          ],
          "rows": [
            [
              "Capacity",
              "Peak-to-average ratio, growth per month",
              "Sizing for average, failing at peak"
            ],
            [
              "FinOps",
              "Unit cost per 1,000 orders; egress per month",
              "Watching storage, ignoring egress and idle compute"
            ],
            [
              "Data SLOs",
              "Freshness, volume, schema, distribution targets",
              "Alerting on job status while data is silently stale"
            ],
            [
              "Security",
              "Who can read which rows and columns, audited",
              "Encryption at rest treated as complete security"
            ],
            [
              "Build vs buy",
              "3-year total cost including people and exit",
              "Licence price compared against zero"
            ]
          ]
        },
        "code": "-- Row-level security + least privilege sketch\nCREATE POLICY region_access ON sales\n  USING (region = current_setting('app.region'));\nREVOKE SELECT (salary) ON employees FROM analyst_role;\n-- Envelope encryption idea (config):\n-- kms_master_key: alias/data-prod   (rotated yearly)\n-- per-tenant data key: wrapped by master, stored with dataset metadata\n-- delete tenant data key  =>  tenant backups become unreadable (crypto-shredding)",
        "mistakes": [
          "Keeping all data hot forever because storage feels cheap, while egress and always-on compute quietly dominate the bill.",
          "Pipeline monitoring that only checks job success, so a source sending half the rows or stale data passes green for days.",
          "Building a commodity capability in-house and discovering the real cost is years of on-call, security patches and missing features."
        ],
        "architect": "Trade-off: every reliability and security control costs money and latency; every cost cut spends reliability or risk budget. The architect makes these exchanges explicit with SLOs, error budgets and unit costs, so the business chooses knowingly instead of discovering the price during an incident or an audit.",
        "quiz": [
          {
            "q": "50 million events a day at 1 KB each is about how much raw data per day?",
            "options": [
              "5 GB",
              "50 GB",
              "500 GB",
              "5 TB"
            ],
            "answer": 1,
            "why": "50 million times 1 KB equals 50 GB per day, about 18 TB a year before compression."
          },
          {
            "q": "A freshness SLO is 99 percent monthly and the error budget is almost spent. Correct architect response?",
            "options": [
              "Ship the risky schema change anyway",
              "Pause risky changes and spend effort on reliability until budget recovers",
              "Delete the SLO",
              "Alert less often so it looks green"
            ],
            "answer": 1,
            "why": "Error budgets exist to force this trade: when budget is nearly gone, reliability work outranks feature risk."
          },
          {
            "q": "You must display card ending 4321 in support screens but never need the full number there. Best control?",
            "options": [
              "Tokenization with vault access for support",
              "Masking for display; full value stays tokenized in the payment vault",
              "Encrypt the display with a shared password",
              "Store full card numbers but hide them in the UI"
            ],
            "answer": 1,
            "why": "Masking is irreversible and enough for display; tokenization keeps the real value only where payment flows need it."
          }
        ]
      }
    ]
  },
  {
    "id": "m20",
    "num": 20,
    "title": "Architect Capstone & Interview Mastery",
    "tagline": "Design payment, commerce and fraud systems at real scale, and explain them clearly",
    "icon": "◆",
    "lessons": [
      {
        "id": "m20l1",
        "title": "Capstone: UPI-Scale Payments Ledger",
        "mins": 14,
        "goal": "Design a payments ledger with QPS, storage and failure math, double-entry accounting and idempotency.",
        "tanglish": "Panam sambantham-na kanakku thappu aaga koodadhu. Ledger dhaan unmai, balance adhu oda summary dhaan.",
        "body": [
          "Design prompt: a UPI-style instant payment system. Users pay merchants and each other from bank accounts, money moves in seconds, 24x7, and not one paisa may be lost or duplicated. This is the classic architect capstone because correctness beats speed, yet scale is huge.",
          "## Step 1: estimate load with numbers",
          "Assume 500 million transactions a day at maturity, a realistic order for national UPI scale. Average rate: 500 million divided by 86,400 seconds is about 5,800 transactions per second. Peak is not average: lunch and evening peaks run about 4x average, so design for roughly 25,000 transactions per second, and test at 2x that, 50,000 per second, for festival spikes and retries. Each transaction creates about 6 ledger entries and events (debit, credit, fee, tax, notifications, audit). At 2 KB per stored record across copies, daily new data is roughly 500 million times 6 times 2 KB, about 6 TB a day raw; with compression and tiering, hot storage holds 90 days and cold archive holds years for regulation, commonly 8 to 10 years for financial records. State these numbers first in an interview; they drive every later choice.",
          "## Step 2: the ledger is the truth",
          "Use double-entry bookkeeping: every movement is at least two entries, debit one account and credit another, and total debits always equal total credits. Balances are derived from entries, cached for speed, and rebuildable from the ledger at any time. Entries are append-only: never update or delete; a correction is a new reversing entry that references the original. This gives audit, dispute handling and reconciliation for free. Money is stored as integer paise, never floating point. Each entry carries: entry id, transaction id, account id, direction, amount paise, currency, value timestamp, and a hash chained to the previous entry for tamper evidence in high-assurance designs.",
          "## Step 3: idempotency, because retries are certain",
          "Networks fail after the server commits but before the client hears success, so clients retry. Every payment request carries a client-generated idempotency key, unique per intended payment. The server stores key plus result; a retry with the same key returns the original result instead of paying twice. Enforce with a unique constraint in the database, not only a cache, because cache eviction must not resurrect a duplicate payment. Idempotency keys are kept at least as long as clients may retry, typically 24 to 72 hours hot, with the transaction id permanent in the ledger.",
          "## Step 4: partition key and consistency",
          "Partition by payer account id (hashed) so all entries for one account land on one shard, where a local transaction can check balance and append entries atomically. The hard case is payer and payee on different shards: use a two-phase style flow with a payment state machine: INITIATED, DEBITED, CREDITED, COMPLETED, or FAILED with reversal. Debit first with funds reserved, then credit; if credit fails, write a compensating reversal entry. Never hold a distributed lock across banks; external bank calls sit outside your transaction, driven by the state machine with timeouts and reconciliation files from partner banks. Hot accounts exist: a large merchant or a government collection account receiving 5,000 credits a second becomes a hot partition; mitigate with sub-account sharding for credits and periodic consolidation, since credits commute but debits need balance checks.",
          "## Step 5: failure modes by design",
          "- Duplicate request: idempotency key returns stored result.",
          "- Crash after debit, before credit: state machine resumes from DEBITED on recovery and completes or reverses; money is never in limbo without a state.",
          "- Partner bank timeout: status stays PENDING, background checker queries bank status; do not guess success or failure.",
          "- Clock skew: order by ledger sequence per account, not wall-clock timestamps.",
          "- Reconciliation break: nightly compare ledger totals per bank against bank statements; differences go to a suspense account and an operations queue, never silent adjustment."
        ],
        "example": "Worked numbers: design peak 25,000 payments per second. If one database shard safely does 4,000 write transactions per second with synchronous replica, you need at least 7 shards for writes, so plan 16 shards for headroom, hot accounts and growth. Storage: 6 TB a day raw becomes about 1.5 TB a day after compression and deduplication of events; 90 hot days is about 135 TB across shards, roughly 8.5 TB per shard, which fits modern NVMe nodes. Cost sanity: even at 1 paisa of infrastructure per transaction, 500 million a day is 50 lakh rupees a day, so efficiency per transaction is a board-level number.",
        "table": {
          "head": [
            "Design choice",
            "Decision",
            "Why"
          ],
          "rows": [
            [
              "Source of truth",
              "Append-only double-entry ledger",
              "Audit, reversal and rebuildable balances"
            ],
            [
              "Money type",
              "Integer paise",
              "No floating point rounding loss"
            ],
            [
              "Idempotency",
              "Client key + unique constraint",
              "Retries never double-pay"
            ],
            [
              "Partition key",
              "Hashed payer account id",
              "Atomic balance check + debit on one shard"
            ],
            [
              "Cross-shard flow",
              "State machine + compensating reversal",
              "No distributed locks across banks"
            ],
            [
              "Hot merchant credits",
              "Sub-account sharding + consolidation",
              "Credits commute, debits do not"
            ]
          ]
        },
        "code": "-- Ledger entry + idempotency guard (simplified)\nCREATE TABLE ledger_entries (\n  entry_id bigint PRIMARY KEY,\n  txn_id text NOT NULL,\n  account_id bigint NOT NULL,\n  direction text CHECK (direction IN ('DEBIT','CREDIT')),\n  amount_paise bigint NOT NULL CHECK (amount_paise > 0),\n  created_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE TABLE payment_requests (\n  idempotency_key text PRIMARY KEY,   -- retry returns stored result\n  txn_id text NOT NULL,\n  status text NOT NULL\n);\n-- Invariant check: debits must equal credits per transaction\nSELECT txn_id FROM ledger_entries GROUP BY txn_id\nHAVING SUM(CASE WHEN direction='DEBIT' THEN amount_paise ELSE -amount_paise END) <> 0;",
        "mistakes": [
          "Storing balance as the only truth and updating it in place, so a bug or partial failure loses money with no audit trail to rebuild from.",
          "Using floating point for money, creating rounding differences that reconciliation will find at the worst possible time.",
          "Handling retries by hoping clients do not retry, instead of idempotency keys enforced by a unique constraint."
        ],
        "architect": "Trade-off: a ledger-first design costs more writes and more storage than updating balances, and buys correctness, audit and recoverability. At payment scale you also trade strict global consistency for per-account consistency plus a state machine, because global transactions across shards and banks cannot meet latency or availability needs. Correctness per account, explicit pending states, and reconciliation are the architect compromise.",
        "quiz": [
          {
            "q": "500 million transactions a day, peak 4x average. Design peak is about?",
            "options": [
              "5,800 per second",
              "25,000 per second",
              "500,000 per second",
              "58,000 per second"
            ],
            "answer": 1,
            "why": "Average is about 5,800 per second; times 4 for peak gives roughly 25,000 per second, then test at double."
          },
          {
            "q": "A client retries a payment after a timeout and the first attempt actually succeeded. What prevents double payment?",
            "options": [
              "Faster servers",
              "Idempotency key with a unique constraint returning the stored result",
              "Asking the user to check first",
              "Longer timeouts"
            ],
            "answer": 1,
            "why": "The retry carries the same idempotency key; the server returns the original result instead of executing again."
          },
          {
            "q": "Why partition by payer account id?",
            "options": [
              "It makes reports prettier",
              "Balance check and debit for one account stay atomic on one shard",
              "It removes the need for a ledger",
              "Credits become faster than debits"
            ],
            "answer": 1,
            "why": "Per-account atomicity is the consistency unit that matters; cross-account flow uses a state machine."
          }
        ]
      },
      {
        "id": "m20l2",
        "title": "Capstone: Global Inventory and Real-Time Fraud Detection",
        "mins": 14,
        "goal": "Prevent oversell across regions with reservations, and score fraud inside a strict latency budget.",
        "tanglish": "Stock illaama vikkakoodadhu, fraud-a vida koodadhu — rendu design-um speed-um correctness-um serndhu venum.",
        "body": [
          "Two designs, one theme: decide fast, under contention, with money on both sides of a wrong answer.",
          "## Design A: global e-commerce inventory",
          "Prompt: sell in many countries, one stock pool per warehouse, never oversell, product pages must feel instant. Estimate: 20 million orders a day is about 230 orders per second average, 2,000 per second at sale peak; product page reads are 50x writes, about 100,000 reads per second at peak. Reads can be cached and slightly stale; the decision to sell cannot. Split the system: a cached read model shows approximate availability (in stock, low stock, out of stock), while a strongly consistent inventory service owns the count per SKU per warehouse and is the only writer.",
          "## Oversell prevention and reservation TTL",
          "When a customer starts checkout, reserve stock atomically: decrement available only if available is at least quantity, in one conditional update. The reservation has a TTL, for example 10 minutes: pay within 10 minutes or the reservation expires and stock returns. Payment success converts reservation to sold; payment failure or expiry releases it. This avoids holding stock forever for abandoned carts, which can be 60 to 70 percent of checkouts. Multi-warehouse: choose warehouse by delivery promise and stock, reserve there; if reservation fails, try the next warehouse, then show out of stock honestly.",
          "## Hot SKU problem",
          "A flash sale SKU can receive 50,000 attempts per second for 1,000 units. One database row becomes a lock hotspot. Mitigations: pre-allocate stock into buckets, for example 100 buckets of 10 units each on different shards, so contention divides by 100; queue admission with a waiting room so only a bounded number reach inventory; and fail fast with a clear sold-out response instead of queueing timeouts. Fairness and bot control sit in front: rate limit per account and device, because scalper bots are a business problem expressed as load.",
          "## Design B: real-time fraud detection",
          "Prompt: approve or block each payment in under 300 ms end to end, catch fraud, and do not insult good customers with false declines. Latency budget example: network and gateway 40 ms, feature fetch 30 ms, rules engine 20 ms, ML model scoring 60 ms, decision and logging 30 ms, safety margin 120 ms. Every component gets a budget and a timeout; if the model times out, fall back to rules only, and for low amounts maybe allow with post-transaction review, while high amounts step up to extra authentication instead of a hard decline.",
          "## Features, rules plus ML, feedback loop",
          "Features must be precomputed and served fast: transactions in last 1 hour and 24 hours per account, device and card; average amount; distance from usual location; new payee flag. A streaming job updates counters in a low-latency store; the scorer reads them in single-digit milliseconds. Rules catch known patterns instantly (blocklisted device, impossible travel, velocity breach). ML catches combinations humans did not write rules for. Both write a decision log with feature values and model version, because disputes and audits ask why. The feedback loop closes the system: confirmed fraud labels from chargebacks and investigations, which arrive days to weeks later, retrain the model; measure precision and recall at the operating threshold, and track false decline rate as a first-class metric, since blocking 1 percent of good orders can cost more than the fraud prevented."
        ],
        "example": "Numbers example: payment volume 10 million a day, fraud rate 0.1 percent, average fraud loss 4,000 rupees. Unchecked fraud loss is about 40 lakh rupees a day. A model catching 80 percent of fraud at a 0.3 percent false decline rate: saves about 32 lakh a day, but falsely declines 30,000 good payments; if half retry successfully and average order is 1,500 rupees, lost sales are about 2.25 crore rupees of revenue, of which margin maybe 10 percent, about 22.5 lakh. The threshold decision is therefore a business calculation, not a pure accuracy contest, and it changes by amount band and customer segment.",
        "table": {
          "head": [
            "Problem",
            "Core mechanism",
            "Key number"
          ],
          "rows": [
            [
              "Oversell",
              "Atomic conditional decrement + reservation",
              "TTL about 10 minutes"
            ],
            [
              "Hot SKU",
              "Stock buckets across shards + waiting room",
              "50,000 attempts/sec vs 1,000 units"
            ],
            [
              "Stale product page",
              "Cached approximate availability",
              "Reads 50x writes, cache absorbs peak"
            ],
            [
              "Fraud latency",
              "Per-hop budget + timeouts + fallback",
              "Under 300 ms end to end"
            ],
            [
              "False declines",
              "Threshold by amount band, step-up auth",
              "Track false decline rate like fraud rate"
            ],
            [
              "Model drift",
              "Chargeback labels retrain model",
              "Labels lag days to weeks"
            ]
          ]
        },
        "code": "-- Atomic reservation: succeeds only if stock is enough (no oversell)\nUPDATE inventory\nSET available = available - :qty,\n    reserved  = reserved + :qty\nWHERE sku = :sku AND warehouse_id = :wh AND available >= :qty;\n-- Check affected rows: 1 = reserved, 0 = out of stock.\n-- Reservation row carries expires_at = now() + interval '10 minutes';\n-- a sweeper releases expired reservations back to available.",
        "mistakes": [
          "Checking stock with a SELECT and then updating in a separate step, so two buyers both see the last unit and both buy it.",
          "Reserving stock with no expiry, so abandoned carts lock inventory during the biggest sale of the year.",
          "Tuning a fraud model only for fraud catch rate while ignoring false declines, quietly taxing good customers."
        ],
        "architect": "Trade-off: inventory chooses strong consistency at the reservation point and stale reads everywhere else; fraud chooses a latency budget with graceful degradation over perfect scoring. In both, the architect separates the decision that must be exact from the display that may be approximate, and prices both kinds of error in money before choosing thresholds.",
        "quiz": [
          {
            "q": "Two buyers race for the last unit. Which design prevents oversell?",
            "options": [
              "SELECT stock, then UPDATE if it looked enough",
              "One atomic conditional UPDATE that decrements only if available >= qty, checking affected rows",
              "Cache the stock count for speed",
              "Let both buy and apologise to one"
            ],
            "answer": 1,
            "why": "Atomic conditional update makes check-and-decrement a single indivisible step; exactly one buyer wins."
          },
          {
            "q": "Why give checkout reservations a TTL of about 10 minutes?",
            "options": [
              "To make the database smaller",
              "Abandoned carts release stock back for real buyers",
              "Payments need 10 minutes to process",
              "To slow down bots"
            ],
            "answer": 1,
            "why": "Most checkouts are abandoned; without expiry their reservations would lock stock during peak sales."
          },
          {
            "q": "Fraud model times out during a payment. Best designed behaviour?",
            "options": [
              "Block every payment until it recovers",
              "Fall back to rules, allow low amounts with review, step up auth for high amounts",
              "Approve everything silently",
              "Retry the model five times inside the payment"
            ],
            "answer": 1,
            "why": "Graceful degradation by amount band keeps revenue flowing while controlling risk, inside the latency budget."
          }
        ]
      },
      {
        "id": "m20l3",
        "title": "Failure-Mode Drills: Detect, Act, Fix Permanently",
        "mins": 13,
        "goal": "Practise the six classic production failures with detection, immediate action and permanent fix for each.",
        "tanglish": "Problem varum bodhu bayapadaama, first enna seyyanum-nu theriyanam. Adhu dhaan drill oda purpose.",
        "body": [
          "Systems fail in known shapes. Architects drill them before production does. For each failure below: how you detect it, what you do in the first minutes, and the permanent fix so it cannot recur the same way.",
          "## 1. Region down",
          "Detect: health checks and synthetic transactions failing from outside, error rate by region, cloud status. Act: shift traffic to the surviving region by DNS or load balancer, declare incident, freeze deploys, check data replication lag before promoting replicas so you know your data loss window (RPO) and expected recovery time (RTO). Fix: multi-region active-passive or active-active for critical paths, regular game days where a region is actually evacuated, and backups tested by restoring, not by existing.",
          "## 2. Hot partition",
          "Detect: one shard or partition at 100 percent CPU or throttling while others idle; top-key metrics show one tenant, SKU or account dominating. Act: rate-limit the hot key, shed non-critical traffic, add read replicas for read heat, split or bucket the hot key if the design allows. Fix: choose partition keys with high cardinality, bucket hot entities by design, per-tenant quotas, and load tests with skewed data, not uniform data.",
          "## 3. Poison message",
          "Detect: consumer lag growing, one message repeatedly failing and being redelivered, error logs with the same message id. Act: move the message to a dead-letter queue, unblock the partition, replay later after inspection. Fix: schema validation at publish, consumer idempotency, max retry with backoff then DLQ by default, and alerting on DLQ depth so poison is seen in minutes, not days.",
          "## 4. Schema break",
          "Detect: contract tests failing, consumer parse errors after a producer deploy, distribution SLO alarms such as null rate jumping. Act: roll back the producer or enable tolerant reading (ignore unknown fields, default missing ones), pause downstream jobs that would publish wrong numbers. Fix: schema registry with backward-compatibility checks in CI, expand-contract for breaking changes, versioned events, and producer-owned contract tests with real consumers.",
          "## 5. Clock skew",
          "Detect: timestamps from one host minutes ahead or behind, ordering anomalies, tokens expiring early, leases expiring wrongly. Act: remove the host from rotation, resync time, distrust wall-clock ordering for affected data and use sequence numbers. Fix: NTP monitoring with skew alerts, monotonic clocks for durations, logical sequence per aggregate for ordering, and never use client timestamps as truth for money or security decisions.",
          "## 6. Cascading retry storm",
          "Detect: request rate multiplying while real user traffic is flat, downstream latency rising, queues filling with retries of already-failed work. Act: open circuit breakers, cut retry counts, shed load at the edge, scale the bottleneck if it is truly capacity. Fix: retries only with exponential backoff plus jitter, a total retry budget such as retries capped at 10 percent of requests, timeouts shorter than caller patience, and bulkheads so one slow dependency cannot consume all threads."
        ],
        "example": "Drill example: a payment dependency slows from 50 ms to 2 seconds. Without protection, each caller retries 3 times, so load on the struggling dependency quadruples, queues fill, and healthy services behind the same thread pool stall: a partial slowdown becomes a full outage in about 10 minutes. With a 300 ms timeout, circuit breaker opening at 50 percent errors, and a 10 percent retry budget, the same incident degrades to step-up authentication for some payments while the rest of the platform stays up. The difference is design decisions made months earlier.",
        "table": {
          "head": [
            "Failure",
            "Detect",
            "Immediate action",
            "Permanent fix"
          ],
          "rows": [
            [
              "Region down",
              "External health checks, error rate by region",
              "Shift traffic, promote replicas knowing RPO/RTO",
              "Multi-region design + evacuation game days"
            ],
            [
              "Hot partition",
              "One shard saturated, top-key metrics",
              "Rate-limit hot key, shed load",
              "High-cardinality keys, bucketing, quotas"
            ],
            [
              "Poison message",
              "Consumer lag, same message id failing",
              "Move to dead-letter queue, unblock",
              "Validation, idempotency, retry cap + DLQ alerts"
            ],
            [
              "Schema break",
              "Parse errors, distribution SLO alarm",
              "Rollback producer, tolerant reading",
              "Schema registry, contract tests, expand-contract"
            ],
            [
              "Clock skew",
              "Host timestamps off, ordering anomalies",
              "Drain host, resync, use sequences",
              "NTP skew alerts, logical ordering"
            ],
            [
              "Retry storm",
              "Request rate multiplies, latency climbs",
              "Circuit breakers, cut retries, shed load",
              "Backoff + jitter, retry budget, bulkheads"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Retrying every failure immediately and unlimited times, turning a small slowdown into a self-inflicted denial of service.",
          "Treating backups as protection without ever testing a restore or a region evacuation.",
          "Ordering financial events by wall-clock timestamps from many machines, then debugging impossible sequences after clock skew."
        ],
        "architect": "Trade-off: resilience features cost money and complexity every day to save you on the worst day. Spend them by blast radius: payment and identity paths earn multi-region, breakers and drills; internal reports earn a clear error message and a rerun button. The architect job is deciding, in advance and in writing, how each part is allowed to fail.",
        "quiz": [
          {
            "q": "A dependency slows down and request volume quadruples while user traffic is flat. Most likely failure?",
            "options": [
              "Hot partition",
              "Cascading retry storm",
              "Clock skew",
              "Schema break"
            ],
            "answer": 1,
            "why": "Retries multiplying load on a struggling dependency is the retry storm signature; breakers and retry budgets stop it."
          },
          {
            "q": "Consumer lag grows and the same message id fails repeatedly. First action?",
            "options": [
              "Restart all consumers repeatedly",
              "Move the message to a dead-letter queue to unblock the partition",
              "Delete the topic",
              "Increase partitions and hope"
            ],
            "answer": 1,
            "why": "A poison message blocks its partition; quarantining it to a DLQ restores flow while you inspect it."
          },
          {
            "q": "Before promoting a replica during a region outage, what must you check?",
            "options": [
              "The dashboard colour",
              "Replication lag, to know the data loss window (RPO)",
              "How many deploys happened today",
              "Whether backups exist"
            ],
            "answer": 1,
            "why": "Promotion without knowing lag means unknown data loss; RPO and RTO must be known numbers, rehearsed in game days."
          }
        ]
      },
      {
        "id": "m20l4",
        "title": "Architecture Interview Framework, 10 Q&A and 90-Day Plan",
        "mins": 15,
        "goal": "Run any system design interview with a repeatable framework, answer advanced questions, and follow a 90-day practice plan.",
        "tanglish": "Interview-la tool peru solla varala, decision eppadi edukkurenu kaatta varanga. Framework vechu practice pannunga.",
        "body": [
          "Architecture interviews test structured thinking under time pressure. Use the same five steps every time, say your assumptions out loud, and keep numbers on the board from minute five.",
          "## The framework: clarify, estimate, API and model, deep dive, trade-offs",
          "- Clarify (5 minutes): users, scale, consistency needs, latency target, what is out of scope. Ask what matters most: correctness, speed or cost.",
          "- Estimate (5 minutes): QPS average and peak, read-to-write ratio, storage per day and per year, bandwidth. Round numbers are fine; show the method.",
          "- API and data model (10 minutes): main endpoints or events, core entities, keys, partition key, indexes. Name the source of truth.",
          "- Deep dive (15 minutes): the hardest part the interviewer cares about: hot keys, consistency, failure modes, scaling bottleneck.",
          "- Trade-offs and wrap (5 minutes): what you chose, what you gave up, what breaks first at 10x, and how you would evolve it. Never end without failure modes.",
          "## Q1. SQL or NoSQL for a new product?",
          "Start with access patterns and consistency. If relations, joins, transactions and ad-hoc queries matter and scale is under roughly tens of thousands of writes per second, a relational database with good indexes is the default. Choose NoSQL when a known key-based access pattern, extreme write scale or flexible documents dominate, and accept weaker joins and transactions. The answer is a decision rule, not a brand.",
          "## Q2. How do you make a system highly available?",
          "Remove single points of failure at each layer, run across availability zones, health-check and shed bad instances, keep stateless services, replicate data with known RPO, and design degradation: cache, queue, read-only mode. Then prove it with game days. Availability is a tested property, not a diagram property.",
          "## Q3. Strong or eventual consistency?",
          "Strong where money, inventory reservation or uniqueness is decided; eventual where display, search, recommendations and analytics live. State the user-visible effect of staleness in seconds and design the UI to tolerate it. Mixed consistency per data type is the senior answer.",
          "## Q4. How do you handle a hot partition?",
          "Detect with top-key metrics, mitigate with rate limits and read replicas, fix by bucketing the hot key, choosing higher-cardinality partition keys, or pre-allocating stock or credits into sub-accounts that consolidate later.",
          "## Q5. How do you migrate a database with near-zero downtime?",
          "Bulk load, CDC streaming until lag is seconds, verification by counts, checksums and money totals, short cutover freeze, old system read-only as rollback. Rehearse timings before the real window.",
          "## Q6. Cache strategy and invalidation?",
          "Cache-aside with TTL for reads, write-through only where consistency demands it. Invalidation by TTL plus explicit delete on write, accepting a small stale window. Protect against stampede with request coalescing or jittered TTLs, and never cache the decision point for money or stock.",
          "## Q7. How do you guarantee exactly-once processing?",
          "You usually do not; you build effectively-once: at-least-once delivery plus idempotent consumers keyed by event id, deduplication store, and transactional outbox on the producer side. State this honestly; claiming true exactly-once across systems is a red flag.",
          "## Q8. How do you secure multi-tenant data?",
          "Tenant id on every row, row-level security in the database, per-tenant encryption keys for large tenants, policy tests in CI, audit logs, and dedicated databases only where regulation or size pays for them. Defence in depth, not one filter in application code.",
          "## Q9. Your p99 latency doubled after a launch. Debug plan?",
          "Compare by endpoint, region, dependency and version; check saturation (CPU, connections, locks), downstream latency, cache hit rate, hot keys and retry volume. Roll back or shed load first if users are hurting, then find the cause with traces, not guesses.",
          "## Q10. Build or buy this capability?",
          "Score fit, 3-year total cost including people, time to value, operational burden, compliance, lock-in and exit cost, with weights agreed first. Buy undifferentiated heavy lifting; build core advantage. Write the reversal criteria.",
          "## 90-day architect-level plan",
          "Practice in weekly loops: learn one theme, design one system on paper with numbers, review against a checklist (estimates, partition key, consistency, failure modes, cost), and explain it aloud in 30 minutes as if teaching. Two focused hours on weekdays and a longer design session on weekends is enough if every week produces one written design and one ADR."
        ],
        "example": "Example of framework speed: prompt is design a URL shortener. Clarify: 100 million new links a month, reads 100x writes. Estimate: writes about 40 per second, reads about 4,000 per second average, 20,000 peak; storage 100 million times 500 bytes is 50 GB a month. Model: short code as primary key, base62 of a distributed counter or hash with collision check. Deep dive: cache hot links, analytics via async events, abuse and expiry. Trade-offs: counter gives short codes but predictable; hash hides volume but needs collision handling. That is a complete senior answer in about 35 minutes because numbers came first.",
        "table": {
          "head": [
            "Weeks",
            "Theme",
            "Weekly output"
          ],
          "rows": [
            [
              "1-2",
              "Estimation, latency percentiles, capacity and cost math",
              "2 designs with full numbers on one page each"
            ],
            [
              "3-4",
              "Consistency, transactions, idempotency, outbox, CDC",
              "Payments ledger design + 1 ADR"
            ],
            [
              "5-6",
              "Partitioning, hot keys, caching, queues",
              "Inventory and flash-sale design"
            ],
            [
              "7-8",
              "Multi-tenancy, security architecture, compliance basics",
              "SaaS design with RLS and key management"
            ],
            [
              "9-10",
              "Data platform: lakehouse, streaming, data SLOs, FinOps",
              "Pipeline design with freshness SLO and unit cost"
            ],
            [
              "11-12",
              "Failure drills, migration, build vs buy",
              "Game-day plan + migration runbook"
            ],
            [
              "13",
              "Mock interviews and revision",
              "3 timed mocks, fix weakest theme"
            ]
          ]
        },
        "code": "-- Interview whiteboard skeleton (fill numbers first)\n-- Clarify: users? peak? consistency? latency? out of scope?\n-- Estimate: QPS avg/peak, read:write, GB/day, TB/year\n-- Model: entities, primary key, partition key, source of truth\n-- Deep dive: hot key, failure modes, bottleneck at 10x\n-- Trade-offs: chose X over Y because number Z; revisit if ...",
        "mistakes": [
          "Jumping to tool names in minute one with no estimates, so every later choice floats without scale.",
          "Designing only the happy path and never mentioning failure, retries or what breaks first at 10x load.",
          "Claiming exactly-once delivery or zero data loss without explaining the mechanism and its cost."
        ],
        "architect": "Trade-off: interview performance and real architecture use the same muscle, deciding with numbers and stating what you gave up. The 90-day plan trades breadth for depth: fewer topics, each ending in a written design, an ADR and a spoken explanation. That portfolio of decisions is also exactly what promotion panels and clients want to see.",
        "quiz": [
          {
            "q": "In a design interview, what should happen before choosing a database?",
            "options": [
              "Name your favourite database",
              "Clarify requirements and estimate QPS, storage and read-to-write ratio",
              "Draw the full microservice diagram",
              "Discuss office locations"
            ],
            "answer": 1,
            "why": "Scale and consistency needs drive the database choice; numbers first, tools second."
          },
          {
            "q": "Best honest answer on exactly-once processing across systems?",
            "options": [
              "It is a checkbox in the queue settings",
              "Build effectively-once: at-least-once delivery plus idempotent consumers and transactional outbox",
              "Use bigger servers",
              "Disable retries"
            ],
            "answer": 1,
            "why": "True exactly-once across independent systems is not generally achievable; idempotency makes redelivery harmless."
          },
          {
            "q": "Which closing habit most signals architect level?",
            "options": [
              "Listing more tools",
              "Stating trade-offs, failure modes and what breaks first at 10x load",
              "Promising zero downtime forever",
              "Avoiding numbers"
            ],
            "answer": 1,
            "why": "Architects are judged on decisions under constraints: what was chosen, what was given up, and how it fails."
          }
        ]
      }
    ]
  }
];
