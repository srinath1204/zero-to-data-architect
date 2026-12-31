window.CONTENT_A = [
  {
    "id": "m1",
    "num": 1,
    "title": "The Data Journey End to End",
    "tagline": "From one real-world event to one good decision",
    "icon": "◈",
    "lessons": [
      {
        "id": "m1l1",
        "title": "Business Event to Decision: The Full Journey",
        "mins": 8,
        "goal": "Trace any piece of data through seven steps, from a real event to a decision.",
        "tanglish": "Oru event nadandha, adhu decision aaga maarum varaikkum 7 step irukku — ovvonnaiyum purinjikonga.",
        "body": [
          "Every data system starts outside the computer. A customer books a table, a payment succeeds, a sensor reads 31 degrees, or a delivery rider reaches a door. That real-world happening is called a business event. If nobody records it, the business cannot learn from it.",
          "## The seven steps",
          "- 1. Event: something happens in the real world, for example a customer books token number 42 at 7:05 PM.\n- 2. Source: the app, website, machine, or person who first records it. Here the booking app is the source.\n- 3. Gather (ingest): move a copy of the record from the source into your data platform, without slowing the app down.\n- 4. Store: keep it safely, cheaply, and for as long as rules and business need require — days, years, or forever.\n- 5. Organize (model and clean): fix duplicates, join related records, and shape data so questions are easy to ask.\n- 6. Serve: give the right people and systems the right view — a dashboard, an API, a report, or a machine learning feature.\n- 7. Decision: a human or a program acts — call the next token, order more stock, or block a fraud payment.",
          "A useful test: pick any number on a dashboard and walk backwards. If you cannot say which events created it, when they arrived, and what cleaning changed them, you do not yet trust that number. Architects design this chain so every step is visible and repeatable.",
          "Small example with numbers: a hotel takes 300 token bookings a day. Each booking record is about 500 bytes. That is only 150 KB a day, about 55 MB a year. The hard part is not size here — it is correctness, timing, and joining bookings to tables, bills, and payments.",
          "## Why each step can fail",
          "Events can be missed when a phone is offline. Gathering can create duplicates when a retry sends the same booking twice. Storage can lose data if there is no backup. Organizing can join the wrong customer. Serving can show yesterday's number as if it were live. Good architecture expects these failures and checks for them."
        ],
        "example": "A hotel owner opens a dashboard at 9 PM and sees: 214 tokens booked, 18 cancelled, average wait 22 minutes. Behind that one screen: booking events from the app, table events from staff screens, payment events from the payment provider, gathered every minute, stored raw, cleaned and joined, then served as three numbers. The decision: add one more staff member on Friday evenings.",
        "table": {
          "head": [
            "Step",
            "Question it answers",
            "Typical failure"
          ],
          "rows": [
            [
              "Event",
              "What happened?",
              "Event never recorded"
            ],
            [
              "Gather",
              "Did we receive it?",
              "Duplicate or missing copy"
            ],
            [
              "Store",
              "Can we keep it safely?",
              "Disk loss, no backup"
            ],
            [
              "Organize",
              "What does it mean?",
              "Wrong join, dirty values"
            ],
            [
              "Serve",
              "Who sees what, how fast?",
              "Stale or wrong audience"
            ],
            [
              "Decision",
              "What action follows?",
              "Nobody owns the action"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Starting with a tool (which database?) before naming the event and the decision.",
          "Building a dashboard with no way to trace a number back to raw events.",
          "Assuming data arrives once, in order, and complete. Real systems retry, delay, and duplicate."
        ],
        "architect": "For every design, draw the seven steps on one page. Label the owner, the delay, and the failure check at each step. If a step has no owner, that is where trust will break first.",
        "quiz": [
          {
            "q": "A dashboard shows average wait time. What is the first architect question?",
            "options": [
              "Which chart colour looks best?",
              "Which events created this number, and when did they arrive?",
              "Which laptop should the owner buy?",
              "How many fonts are on the page?"
            ],
            "answer": 1,
            "why": "Trust comes from tracing a number back to its events, timing, and cleaning steps."
          },
          {
            "q": "A booking is sent twice because the phone retried. Which step must handle this?",
            "options": [
              "Event",
              "Gather and organize, by detecting the duplicate booking id",
              "Decision only",
              "None, duplicates are harmless"
            ],
            "answer": 1,
            "why": "Retries are normal. Ingestion and cleaning must deduplicate using a stable id."
          },
          {
            "q": "300 bookings a day at 500 bytes each is about how much per year?",
            "options": [
              "55 GB",
              "5.5 TB",
              "About 55 MB",
              "55 bytes"
            ],
            "answer": 2,
            "why": "300 x 500 = 150,000 bytes a day; times 365 is about 55 MB a year. Correctness matters more than size here."
          }
        ]
      },
      {
        "id": "m1l2",
        "title": "Running the Business vs Understanding the Business",
        "mins": 8,
        "goal": "Separate OLTP systems that run daily work from decision systems that analyse history.",
        "tanglish": "OLTP na daily velai nadakkum system; decision system na pazhaya data vechu yosikkum system.",
        "body": [
          "Two very different jobs use data. Job one: run the business right now. Book this token, take this payment, show the next table. Job two: understand the business over time. Which Fridays are busiest? Which dishes waste most food? These jobs need different designs.",
          "## OLTP: online transaction processing",
          "OLTP systems handle many small, fast, exact operations. A booking app may do 50 writes a second at dinner peak, each touching one or a few rows, each needing an answer in under 200 milliseconds. Correctness is strict: token 42 must not be sold to two customers.",
          "## Decision systems: OLAP and analytics",
          "Analytical systems (often called OLAP) handle fewer, bigger questions over history. One query may scan 2 years of bookings — say 200,000 rows for one hotel, or 2 billion rows for a large chain — and group by day, dish, and city. Taking 5 seconds is fine; taking 5 minutes is not.",
          "- OLTP asks: what is true right now for this one customer?\n- Analytics asks: what pattern is true across many customers and many months?\n- OLTP data is usually current and detailed, updated row by row.\n- Analytics data is usually historical, cleaned, and organised for scanning and grouping.",
          "Mixing both jobs in one database is the classic beginner mistake. A heavy report scanning 2 billion rows will slow down live bookings. That is why companies copy data from operational systems into a warehouse or lakehouse built for analysis.",
          "Think of a kitchen: the order counter must move fast, one order at a time. The end-of-day stock review looks at all orders together. Same ingredients, different workspace. Data architecture makes the same separation."
        ],
        "example": "At 7:30 PM the booking app must confirm a token in 200 ms while 80 customers are booking. At 11 PM the owner asks which hour had the longest wait this month. The first is OLTP; the second should run on a copied, organised dataset so it never blocks bookings.",
        "table": {
          "head": [
            "",
            "OLTP (run)",
            "Analytics / OLAP (understand)"
          ],
          "rows": [
            [
              "Typical question",
              "Is table 7 free now?",
              "Which Fridays had longest waits?"
            ],
            [
              "Rows touched",
              "1 to 10",
              "Thousands to billions"
            ],
            [
              "Speed needed",
              "Under 200 ms",
              "Seconds"
            ],
            [
              "Data age",
              "Current second",
              "Minutes to days old is often fine"
            ],
            [
              "Main risk",
              "Double booking, lost payment",
              "Wrong or stale insight"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Running heavy monthly reports directly on the live booking database.",
          "Expecting analytics data to be correct to the exact second when the business only needs hourly freshness.",
          "Designing one table shape for both fast single-row updates and huge group-by scans."
        ],
        "architect": "Always ask: is this workload running the business or understanding it? Separate them early, then decide how fresh the analytical copy must be. That one decision drives cost and complexity.",
        "quiz": [
          {
            "q": "Which is an OLTP operation?",
            "options": [
              "Average wait by month for 2 years",
              "Confirm token 42 for one customer now",
              "Rank dishes by profit this quarter",
              "Forecast next Diwali demand"
            ],
            "answer": 1,
            "why": "OLTP is small, fast, exact, and about the current moment."
          },
          {
            "q": "Why copy data to a warehouse for reports?",
            "options": [
              "To make bookings slower",
              "So heavy scans do not block live transactions, and history is organised for analysis",
              "Because copies are always more correct",
              "To delete the original"
            ],
            "answer": 1,
            "why": "Separation protects live work and lets analysis use a scan-friendly layout."
          },
          {
            "q": "A report takes 8 seconds over 1 year of data. In analytics this is usually:",
            "options": [
              "A failure, it must be 1 ms",
              "Acceptable if users agreed seconds are fine",
              "Proof the data is wrong",
              "A reason to stop reporting"
            ],
            "answer": 1,
            "why": "Analytics trades milliseconds for scanning huge history; agreed response time matters."
          }
        ]
      },
      {
        "id": "m1l3",
        "title": "Latency and Freshness: How Old Is Your Data?",
        "mins": 7,
        "goal": "Measure data delay, choose a freshness target, and pay only for the speed you need.",
        "tanglish": "Data evlo pazhasu nu dhaan freshness; thevai illama real-time ketta selavu adhigam aagum.",
        "body": [
          "Latency is delay: the time between an event happening and the data being usable. Freshness is the age of the newest data you can see. If a booking happens at 7:05 PM and appears on the dashboard at 7:20 PM, latency is 15 minutes and the dashboard is up to 15 minutes stale.",
          "## Freshness is a business choice, not a trophy",
          "- Fraud blocking may need under 1 second, because money leaves fast.\n- A live token queue needs under 5 seconds, because customers are waiting now.\n- An owner sales dashboard may be fine every 15 minutes or every hour.\n- A monthly finance report can be correct tomorrow morning.",
          "Each step adds delay: the source may export every hour, gathering may run every 10 minutes, cleaning may take 3 minutes, and the dashboard may cache for 5 minutes. Total latency is the sum. Architects budget delay step by step, like a relay race.",
          "Real-time is expensive. Streaming systems run 24 hours a day, need careful handling of late and duplicate events, and are harder to test. Batch systems that run hourly are simpler and often 5 to 10 times cheaper to operate. Pay for speed only where a decision truly changes with speed.",
          "Also separate two ideas: data can be fresh but wrong, or old but correct. A live number that double-counts retries is worse than a 15-minute-old number that is right. State both targets: freshness (for example under 15 minutes) and quality (for example duplicates below 0.1 percent).",
          "Late data is normal. A phone offline in a basement may send a booking 2 hours late. Decide: does the dashboard restate history, or only count arrivals? Finance usually restates; live queues usually do not."
        ],
        "example": "An owner asks for a real-time sales dashboard. Ask what decision changes minute by minute. Staffing and stock decisions change hourly, so a 15-minute refresh is enough and far cheaper. But the customer-facing token position must update in seconds, because the customer acts on it immediately.",
        "table": {
          "head": [
            "Use case",
            "Sensible freshness",
            "Why"
          ],
          "rows": [
            [
              "Fraud block",
              "Under 1 second",
              "Money moves immediately"
            ],
            [
              "Live token position",
              "Under 5 seconds",
              "Customer acts now"
            ],
            [
              "Owner sales view",
              "15 to 60 minutes",
              "Decisions are hourly"
            ],
            [
              "Monthly finance",
              "Next morning",
              "Correctness beats speed"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Asking for real-time everywhere without naming the decision it improves.",
          "Measuring only one step's delay and ignoring source export and dashboard cache.",
          "Treating fresh data as automatically correct data."
        ],
        "architect": "Write the freshness target next to every dataset: source delay plus gather plus clean plus serve. If the sum misses the target, fix the slowest step first — not the most fashionable one.",
        "quiz": [
          {
            "q": "Event at 7:05, visible at 7:20. Latency is:",
            "options": [
              "5 minutes",
              "15 minutes",
              "1 hour",
              "Zero"
            ],
            "answer": 1,
            "why": "Latency is event time to usable time: 15 minutes."
          },
          {
            "q": "Which most needs sub-second freshness?",
            "options": [
              "Monthly finance report",
              "Fraud payment blocking",
              "Yearly menu review",
              "Staff birthday list"
            ],
            "answer": 1,
            "why": "The decision must happen before money leaves."
          },
          {
            "q": "A live dashboard double-counts retries. It is:",
            "options": [
              "Fresh and therefore correct",
              "Fresh but wrong — worse than slightly old and correct",
              "Impossible",
              "A batch problem only"
            ],
            "answer": 1,
            "why": "Freshness and correctness are separate targets; both must be stated."
          }
        ]
      },
      {
        "id": "m1l4",
        "title": "Worked Trace: One Restaurant Token Booking",
        "mins": 9,
        "goal": "Follow one booking through every system, with ids, timing, and failure checks.",
        "tanglish": "Oru token booking eppadi system full-a pogudhu nu step by step paakalaam.",
        "body": [
          "Let us trace one booking with real detail. At 7:05:12 PM a customer opens the app and books a table for 4. The app creates booking_id B-9182, hotel_id H-17, party_size 4, status WAITING, and created_at time. The customer sees token 42. This write must be exact and fast — classic OLTP.",
          "## Minute by minute",
          "- 7:05:12 — booking saved in the operational database; token 42 confirmed to the customer in about 150 ms.\n- 7:05:13 — a change event leaves the database (change data capture) or an API event is published: booking B-9182 created.\n- 7:05:20 — the event lands in raw storage exactly as received, with arrival time added. Nothing is cleaned yet.\n- 7:06:00 — a cleaning job checks: is B-9182 a duplicate? Is party_size between 1 and 20? Is hotel_id known? Bad records go to a quarantine list, not silently deleted.\n- 7:07:00 — the cleaned booking joins hotel details (city, cuisine) and is added to the organised bookings table.\n- 7:07:30 — the owner dashboard refreshes: waiting parties 9, average wait 22 minutes. The customer app, however, reads the live operational system directly, not this dashboard copy.\n- 7:31:00 — the customer is seated. A second event updates status to SEATED with seated_at time. Wait time becomes computable: 26 minutes.\n- 8:40:00 — bill paid, status COMPLETED, amount 1,240 rupees. Now the booking can join revenue analysis.",
          "Notice the two paths. The live path (customer token position) is seconds-fresh and reads operational data. The analysis path (owner trends) is minutes-fresh, cleaned, and historical. Same events, two servings, two freshness targets.",
          "Failure checks in this trace: duplicate B-9182 from a retry is ignored by id; a seated event arriving before the created event (out of order) is held and reapplied; a payment amount of minus 500 is quarantined for review. Each check has a count the team can monitor daily.",
          "Months later, this one booking still matters. It contributes to Friday peak analysis, table-size planning (parties of 4 wait longest), and staff scheduling. That is why raw events are kept: future questions were not known on day one."
        ],
        "example": "If average wait suddenly jumps to 300 minutes, trace backwards: check raw events for B-9182-style records with seated_at before created_at (clock error), duplicates inflating the queue, or a cleaning job that stopped at 6 PM. The trace turns panic into a checklist.",
        "table": {
          "head": [
            "Time",
            "Event",
            "System",
            "Freshness need"
          ],
          "rows": [
            [
              "7:05:12",
              "Token 42 confirmed",
              "Operational DB (OLTP)",
              "Instant"
            ],
            [
              "7:05:20",
              "Raw event landed",
              "Raw storage",
              "Seconds"
            ],
            [
              "7:07:30",
              "Dashboard updated",
              "Warehouse / lakehouse",
              "Minutes"
            ],
            [
              "7:31:00",
              "Seated, wait = 26 min",
              "Event + organised table",
              "Minutes"
            ],
            [
              "8:40:00",
              "Paid 1,240 rupees",
              "Payment + analysis",
              "Minutes to hours"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Serving the live customer queue from a minutes-old analytical copy.",
          "Deleting raw events after cleaning, so errors cannot be replayed or audited.",
          "No stable booking_id, making duplicates and updates impossible to match."
        ],
        "architect": "Trace one record end to end for every design review. If the team cannot follow B-9182 through each system with times and checks, the architecture is a diagram, not a system.",
        "quiz": [
          {
            "q": "Why does the customer app not read the owner dashboard copy?",
            "options": [
              "Dashboards are secret",
              "The customer needs seconds-fresh live status; the analytical copy is minutes old",
              "Customers cannot read",
              "It would be too fast"
            ],
            "answer": 1,
            "why": "Different decisions need different freshness; live status comes from operational data."
          },
          {
            "q": "A retry sends booking B-9182 again. Correct handling?",
            "options": [
              "Create token 43 as well",
              "Ignore or merge by booking_id so it counts once",
              "Delete the hotel",
              "Charge the customer twice"
            ],
            "answer": 1,
            "why": "Stable ids make deduplication possible."
          },
          {
            "q": "Wait time of 26 minutes becomes computable when:",
            "options": [
              "The app is installed",
              "The seated event with seated_at arrives and joins the created event",
              "Midnight passes",
              "The owner guesses"
            ],
            "answer": 1,
            "why": "Wait = seated_at minus created_at; both events are needed."
          }
        ]
      }
    ]
  },
  {
    "id": "m2",
    "num": 2,
    "title": "Where Data Comes From",
    "tagline": "Apps, APIs, files, machines, and the pipes between them",
    "icon": "◎",
    "lessons": [
      {
        "id": "m2l1",
        "title": "Sources: Apps, APIs, Files, IoT, and Logs",
        "mins": 8,
        "goal": "Classify common sources and know what each one is good and bad at.",
        "tanglish": "Data enga irundhu varudhu nu therijaa dhaan, adha eppadi edukkanum nu mudivu panna mudiyum.",
        "body": [
          "Data sources differ in shape, speed, and trust. An architect first inventories sources before choosing tools. Five families cover most real systems.",
          "## The five families",
          "- Applications and their databases: booking apps, billing systems, CRM tools. Structured, exact, and owned by a team. Example: 300 bookings a day, each row clean and typed.\n- APIs: another company's system you call over the network — payment status, maps, weather. You depend on their limits, for example 100 calls per minute, and their changes without warning.\n- Files: CSV, Excel, JSON, or PDF drops from partners and old systems. Simple, but late and messy: a daily file at 2 AM with 40,000 rows and three different date formats.\n- IoT and machines: sensors, meters, vehicles, kitchen equipment. High volume, small messages. One temperature sensor every 10 seconds makes 8,640 readings a day; 1,000 sensors make 8.6 million.\n- Logs and clicks: app logs, website clicks, error traces. Huge, semi-structured, and noisy, but they reveal behaviour: which screen made customers abandon booking?",
          "Each source needs four facts recorded: owner (who to call), format and schema (what fields mean), rate (rows per second or files per day), and reliability (does it retry, duplicate, or lose data?). Without an owner, a broken source stays broken.",
          "Trust also differs. Your own booking database is a system of record. A partner file is a claim to verify. A sensor can drift and report 200 degrees in a fridge. Cleaning rules should match source trust.",
          "Volume surprises come from logs and IoT, not from business tables. A modest app can produce 10 GB of logs a day while its booking table grows by 150 KB. Plan storage and retention per source, not with one rule for all."
        ],
        "example": "A hotel group collects: bookings from its app (structured, 5,000 rows a day across 20 hotels), payments from a payment API (rate-limited), supplier prices as a weekly Excel file (messy), fridge temperatures from sensors (every minute), and app click logs (2 GB a day). Each needs a different pipe and different checks.",
        "table": {
          "head": [
            "Source",
            "Shape",
            "Typical volume",
            "Main risk"
          ],
          "rows": [
            [
              "App database",
              "Structured rows",
              "Hundreds to millions/day",
              "Slowing live app if read badly"
            ],
            [
              "API",
              "JSON responses",
              "Limited by provider",
              "Rate limits, silent changes"
            ],
            [
              "Files",
              "CSV / Excel",
              "Daily or weekly drops",
              "Late, messy formats"
            ],
            [
              "IoT sensors",
              "Small messages",
              "Millions/day possible",
              "Drift, duplicates, gaps"
            ],
            [
              "Logs / clicks",
              "Semi-structured text",
              "GB per day",
              "Noise, privacy, cost"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Treating a partner Excel file with the same trust as your own database.",
          "Forgetting log and IoT volume when estimating storage cost.",
          "No named owner for a source, so failures have nobody to fix them."
        ],
        "architect": "Keep a source register: owner, format, rate, delay, trust level, and retention. Review it before every design. Most data incidents are source changes nobody announced.",
        "quiz": [
          {
            "q": "1,000 sensors sending every 10 seconds produce about:",
            "options": [
              "8,640 readings a day total",
              "8.6 million readings a day",
              "1,000 readings a day",
              "86 readings a day"
            ],
            "answer": 1,
            "why": "Each sensor makes 8,640 a day; times 1,000 is 8.64 million."
          },
          {
            "q": "Which source is usually least trustworthy without checks?",
            "options": [
              "Your own booking database",
              "A partner Excel file with mixed date formats",
              "A typed API with a contract",
              "Your payment ledger"
            ],
            "answer": 1,
            "why": "Files from outside are claims to verify, not systems of record."
          },
          {
            "q": "A source register should include:",
            "options": [
              "Only the tool name",
              "Owner, format, rate, delay, and trust level",
              "The office address",
              "Nothing, memory is enough"
            ],
            "answer": 1,
            "why": "These facts decide pipe design and who fixes failures."
          }
        ]
      },
      {
        "id": "m2l2",
        "title": "CDC: Catching Every Change as It Happens",
        "mins": 8,
        "goal": "Understand change data capture and when it beats repeated full copies.",
        "tanglish": "CDC na database-la nadakkura ovvoru change-aiyum udane pudikkura vazhi.",
        "body": [
          "Change data capture, or CDC, streams every insert, update, and delete from a source database as an event, in order, usually by reading the database transaction log. Instead of copying a whole table every night, you receive only what changed.",
          "## Why it matters",
          "Imagine a bookings table with 50 million rows. A nightly full copy moves 50 million rows to find 20,000 changes. CDC moves only the 20,000 changes, within seconds. That is less load on the live system, fresher data, and a full history of how each row evolved.",
          "- Insert: booking B-9182 created, status WAITING.\n- Update: B-9182 status WAITING to SEATED, with before and after values.\n- Delete: a test booking removed — CDC tells you, a simple copy might never notice.",
          "CDC events carry the primary key, the operation type, a timestamp or log position, and the changed columns. Downstream, you apply them in order to build a current copy, or keep every version for history and audit.",
          "Challenges are real. Schema changes (a new column) must flow through safely. A huge bulk update can flood the stream. Deletes need care: downstream copies must also delete, for privacy and correctness. Ordering per key must be preserved, even if overall processing is parallel.",
          "Alternatives exist. Polling with an updated_at column is simpler but misses deletes and rapid double-updates. Dual writes (app writes to DB and to a queue) often disagree when one fails. The outbox pattern fixes that: write the event in the same database transaction, then relay it. CDC from the log is usually the most reliable because the log is the database's own truth.",
          "Use CDC when freshness matters, tables are large, deletes matter, or history must be kept. Use simple scheduled copies when data is small, daily freshness is fine, and simplicity wins."
        ],
        "example": "A chain with 50 million historical bookings needs owner dashboards 5 minutes fresh. Nightly copies are too stale and heavy. CDC streams about 20,000 changes a day — roughly one every 4 seconds on average, bursting at dinner — and the warehouse stays minutes behind without touching live booking performance.",
        "table": {
          "head": [
            "Method",
            "Freshness",
            "Deletes seen?",
            "Load on source"
          ],
          "rows": [
            [
              "Nightly full copy",
              "Up to 24 hours",
              "Only by comparison",
              "High"
            ],
            [
              "Poll updated_at",
              "Minutes",
              "No",
              "Medium"
            ],
            [
              "CDC from log",
              "Seconds",
              "Yes",
              "Low"
            ],
            [
              "Dual write",
              "Seconds",
              "If coded",
              "Low, but can disagree"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Polling updated_at and assuming deletes and double-updates are captured.",
          "Applying CDC events out of order for the same booking.",
          "Ignoring schema changes until the pipeline breaks at peak hour."
        ],
        "architect": "Ask three questions: how fresh, how big, do deletes matter? If any answer is demanding, design CDC or an outbox from the start; retrofitting history later is painful.",
        "quiz": [
          {
            "q": "CDC mainly reads:",
            "options": [
              "The dashboard",
              "The database transaction log",
              "Customer emails",
              "The office printer"
            ],
            "answer": 1,
            "why": "The log records every committed change in order."
          },
          {
            "q": "50 million rows, 20,000 daily changes. CDC moves:",
            "options": [
              "All 50 million rows nightly",
              "Only the 20,000 changes",
              "Nothing",
              "Only deletes"
            ],
            "answer": 1,
            "why": "That efficiency and freshness is the point of CDC."
          },
          {
            "q": "Polling updated_at commonly misses:",
            "options": [
              "Inserts",
              "Deletes and rapid double-updates",
              "Everything",
              "Weekends"
            ],
            "answer": 1,
            "why": "A deleted row leaves nothing to poll; two quick updates look like one."
          }
        ]
      },
      {
        "id": "m2l3",
        "title": "Batch vs Streaming: Scheduled Loads or Live Flow",
        "mins": 8,
        "goal": "Choose batch, streaming, or a mix based on decision speed and cost.",
        "tanglish": "Batch na sethu vechu orey time-la anuppu; streaming na varum bodhe process pannu.",
        "body": [
          "Batch processing collects data and processes it in scheduled chunks: every hour, every night, every month-end. Streaming processes each event, or tiny micro-batches of seconds, as it arrives. Both are legitimate; the decision speed decides.",
          "## Batch strengths",
          "Batch is simple to test and rerun. If the 2 AM job fails, fix and rerun it; the same input gives the same output. Costs are predictable because machines run only during the job. Most finance, inventory, and monthly reporting is batch and proud of it.",
          "## Streaming strengths",
          "Streaming serves decisions that decay in seconds: fraud blocks, live queues, dynamic pricing, machine alerts. It handles late and out-of-order events with watermarks — a rule like wait 2 minutes for late events, then finalise the window and handle stragglers separately.",
          "- Batch latency: minutes to hours. Streaming latency: milliseconds to seconds.\n- Batch failure: rerun the chunk. Streaming failure: replay from a saved position in the stream.\n- Batch cost: pay during jobs. Streaming cost: always-on machines, even at 3 AM.",
          "A common mature pattern is hybrid: stream for live operations, batch for correct historical restatement. The live number guides action now; the nightly batch number is the audited truth. Name which is which, or teams will argue over two different sales totals.",
          "Micro-batching every 1 to 5 minutes is often the sweet spot for dashboards: near-live freshness with batch-like simplicity. Many teams claiming real-time actually need micro-batch and save large cost and complexity.",
          "Volume check: 10,000 events a second is 864 million a day. Streaming that needs partitioning and careful state management. The same volume in hourly batch is 36 million rows per file — routine for modern warehouses."
        ],
        "example": "Token queue positions stream with 3-second freshness because customers act now. Owner revenue reports load hourly in batch. Month-end finance closes nightly with full restatement. One business, three speeds, each matched to its decision.",
        "table": {
          "head": [
            "",
            "Batch",
            "Streaming"
          ],
          "rows": [
            [
              "Latency",
              "Minutes to hours",
              "Milliseconds to seconds"
            ],
            [
              "Rerun",
              "Easy, same input same output",
              "Replay from stream position"
            ],
            [
              "Cost shape",
              "Pay during jobs",
              "Always-on"
            ],
            [
              "Best for",
              "Finance, reports, ML training",
              "Fraud, live queues, alerts"
            ],
            [
              "Hard part",
              "Waiting for the schedule",
              "Late, duplicate, out-of-order events"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Streaming everything because it sounds modern, then paying always-on cost for hourly decisions.",
          "No watermark or late-data rule, so streaming totals keep changing silently.",
          "Two totals (live and batch) with no labels, causing trust arguments."
        ],
        "architect": "Match speed to decision decay: how fast does this decision lose value? Choose the slowest, simplest processing that still arrives in time.",
        "quiz": [
          {
            "q": "Month-end finance close is usually best as:",
            "options": [
              "Streaming per millisecond",
              "Batch, with rerunnable audited jobs",
              "Manual screenshots",
              "No processing"
            ],
            "answer": 1,
            "why": "Correctness and rerunnability beat speed for finance close."
          },
          {
            "q": "A watermark in streaming is:",
            "options": [
              "A logo on reports",
              "A rule for how long to wait for late events before finalising a window",
              "A type of sensor",
              "A backup file"
            ],
            "answer": 1,
            "why": "Watermarks balance freshness against late arrivals."
          },
          {
            "q": "10,000 events a second equals about:",
            "options": [
              "864,000 a day",
              "86 million a day",
              "864 million a day",
              "10,000 a day"
            ],
            "answer": 2,
            "why": "10,000 x 86,400 seconds = 864 million per day."
          }
        ]
      },
      {
        "id": "m2l4",
        "title": "Ingestion Patterns: Push, Pull, Raw Zone, Schema Timing",
        "mins": 9,
        "goal": "Design how data enters: who moves it, where it lands first, and when structure is enforced.",
        "tanglish": "Data-va eppadi ulla kondu varadhu, enga first veikkardhu, schema eppo check pandradhu — idhu dhaan ingestion design.",
        "body": [
          "Ingestion is the doorway. Four design choices shape everything downstream: push or pull, landing zone, schema timing, and idempotency (safe retries).",
          "## Push vs pull",
          "In push, the source sends data to you: a webhook on payment success, a sensor publishing messages. Push is fast but you must handle bursts and verify senders. In pull, you fetch on your schedule: call an API every 15 minutes, read a file each night. Pull gives you control of timing and load, but freshness waits for your schedule.",
          "## Landing and raw zone",
          "Whatever arrives should first land unchanged in a raw zone, with arrival time and source name attached. Raw is your evidence locker. If cleaning logic has a bug, you replay from raw instead of begging the source to resend. Keep raw immutable: never edit in place; corrections arrive as new records.",
          "- Raw zone: exact copies, partitioned by date and source, cheap object storage.\n- Cleaned zone: typed, deduplicated, validated records.\n- Serving zone: shaped for dashboards, APIs, and models.",
          "## Schema-on-write vs schema-on-read",
          "Schema-on-write validates structure before storing: a booking without hotel_id is rejected at the door. Strong quality, but a source change can block ingestion. Schema-on-read stores raw first and interprets when querying: flexible for messy logs and evolving JSON, but every reader must handle the mess, and errors surface late.",
          "Mature platforms mix both: land raw with almost no rejection (only safety checks), then enforce schema when promoting to the cleaned zone, quarantining bad records with reasons. Nothing is silently dropped; counts reconcile: received = cleaned + quarantined.",
          "Idempotency makes retries safe. Each record carries a stable id; processing the same record twice produces the same result once. Without this, every network retry becomes double revenue."
        ],
        "example": "Payments push webhooks (fast, verified by signature) into raw storage. Supplier files are pulled nightly into the same raw zone. A promotion job validates both into cleaned tables; 37 of 40,000 supplier rows fail price checks and go to quarantine with reasons, while 39,963 proceed. Counts reconcile exactly.",
        "table": {
          "head": [
            "Choice",
            "Option A",
            "Option B",
            "Decide by"
          ],
          "rows": [
            [
              "Movement",
              "Push (source sends)",
              "Pull (you fetch)",
              "Freshness vs control"
            ],
            [
              "First landing",
              "Raw, unchanged",
              "Direct to clean tables",
              "Replay and audit needs"
            ],
            [
              "Schema timing",
              "On write (strict door)",
              "On read (flexible)",
              "Source stability and trust"
            ],
            [
              "Retries",
              "Idempotent by stable id",
              "Hope no duplicates",
              "Always choose idempotent"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Cleaning during ingestion and discarding raw, so bugs cannot be replayed.",
          "Silently dropping bad records instead of quarantining with reasons.",
          "No stable ids, so retries double-count revenue and bookings."
        ],
        "architect": "Design the doorway for failure: raw landing, quarantine, reconciliation counts, and idempotent retries. Downstream elegance cannot fix data that was lost or doubled at entry.",
        "quiz": [
          {
            "q": "Why keep an immutable raw zone?",
            "options": [
              "To slow queries",
              "So cleaning bugs can be replayed from original evidence",
              "To hide data",
              "Raw data is always correct"
            ],
            "answer": 1,
            "why": "Raw is the replayable source of truth for reprocessing."
          },
          {
            "q": "Schema-on-read is most useful when:",
            "options": [
              "Data is perfectly stable",
              "Sources are messy or evolving, like logs and JSON",
              "Finance audit is the only use",
              "No one will query the data"
            ],
            "answer": 1,
            "why": "Flexibility first, interpretation at query time."
          },
          {
            "q": "Received 40,000 rows, cleaned 39,963. Quarantined should be:",
            "options": [
              "0, drop the rest silently",
              "37, with reasons recorded",
              "40,000",
              "Unknown and unknowable"
            ],
            "answer": 1,
            "why": "Reconciliation: received = cleaned + quarantined."
          }
        ]
      }
    ]
  },
  {
    "id": "m3",
    "num": 3,
    "title": "Storage Types and How to Choose",
    "tagline": "Files, relational, NoSQL, cache, warehouse, lake, lakehouse",
    "icon": "▦",
    "lessons": [
      {
        "id": "m3l1",
        "title": "Files, Relational Databases, Cache, Object Storage",
        "mins": 8,
        "goal": "Know the four everyday storage building blocks and their sweet spots.",
        "tanglish": "Ovvoru storage-kum oru velai irukku; ellathukkum ore database use pannaadhinga.",
        "body": [
          "Storage choice starts with access pattern: how will data be read and written, by whom, how often, and how fast? Four building blocks cover most needs.",
          "## Files\nPlain files (CSV, JSON, Parquet) are universal and cheap. CSV is human-readable but slow and untyped. Parquet is columnar and compressed — a 1 GB CSV often becomes 100 to 200 MB of Parquet and queries read only needed columns. Files suit exchange, archives, and analytical scans, not concurrent single-row updates.",
          "## Relational databases",
          "Relational databases store typed tables with keys and constraints, and answer flexible SQL questions with transactions. They are the default for business records: bookings, payments, inventory. A well-indexed lookup returns one row among 100 million in milliseconds. Weakness: huge analytical scans and extreme write scale need special design.",
          "## Cache",
          "A cache (for example Redis-style in-memory storage) keeps hot data in RAM for sub-millisecond reads: session data, live queue positions, menu prices read 1,000 times a minute. Cache is a copy, never the only truth. Set expiry (TTL), expect eviction, and design the rebuild path when it is cold.",
          "## Object storage",
          "Object storage keeps whole objects (files, images, backups, raw events) in buckets, addressed by key, at very low cost per GB with high durability. It does not update part of an object or answer row queries by itself; engines read objects to query them. It is the foundation of lakes and raw zones.",
          "- Need exact transactions on rows? Relational.\n- Need the same menu read 60,000 times an hour? Cache in front of relational.\n- Need to keep 10 TB of raw events and images cheaply? Object storage.\n- Need to exchange data with a partner? Files, with a written schema.",
          "Cost intuition: RAM cache is fastest and priciest per GB; relational disk is mid; object storage is cheapest and slowest per request. Architects layer them: object storage for history, relational for current truth, cache for hot reads."
        ],
        "example": "A booking platform stores bookings and payments in a relational database, caches hotel menus and live queue counts for 30 seconds, lands raw events and bill PDFs in object storage, and sends partners a daily Parquet file. Each layer does the job it is priced for.",
        "table": {
          "head": [
            "Storage",
            "Best at",
            "Weak at",
            "Typical speed"
          ],
          "rows": [
            [
              "Files (Parquet)",
              "Exchange, analytical scans",
              "Single-row updates",
              "Seconds per scan"
            ],
            [
              "Relational",
              "Transactions, flexible SQL",
              "Billion-row scans, extreme writes",
              "Milliseconds per row"
            ],
            [
              "Cache (RAM)",
              "Hot repeated reads",
              "Durability, large history",
              "Under 1 ms"
            ],
            [
              "Object storage",
              "Cheap durable bulk",
              "Row queries, partial updates",
              "Tens of ms per object"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Using cache as the only copy of important data.",
          "Storing 10 TB of history in an expensive transactional database by default.",
          "Exchanging CSV with no schema, units, or date format agreement."
        ],
        "architect": "Layer storage by temperature: hot in cache, warm and exact in relational, cold and bulk in object storage. Moving data between layers on a schedule is normal architecture, not failure.",
        "quiz": [
          {
            "q": "Live queue position read 1,000 times a minute, changing every few seconds. Best fit?",
            "options": [
              "Monthly file",
              "Cache with short expiry in front of the database",
              "Object storage only",
              "Printed report"
            ],
            "answer": 1,
            "why": "Hot repeated reads belong in cache, backed by the database truth."
          },
          {
            "q": "Parquet compared with CSV is usually:",
            "options": [
              "Larger and slower",
              "Compressed, columnar, and faster for analytical scans",
              "Only for images",
              "Not a file"
            ],
            "answer": 1,
            "why": "Columnar compression often shrinks CSV by 5 to 10 times."
          },
          {
            "q": "Object storage is weakest at:",
            "options": [
              "Keeping backups",
              "Updating one row inside a huge object with a query",
              "Storing images",
              "Cheap bulk retention"
            ],
            "answer": 1,
            "why": "Objects are whole units; row work needs a database or query engine."
          }
        ]
      },
      {
        "id": "m3l2",
        "title": "NoSQL Family: Document, Key-Value, Wide-Column, Graph",
        "mins": 9,
        "goal": "Match each NoSQL type to the access pattern it was built for.",
        "tanglish": "NoSQL na orey vishayam illa; naalu type, naalu velai — pattern paathu choose pannunga.",
        "body": [
          "NoSQL is not one technology. It is a family that trades some relational flexibility for scale, speed, or shape fit. Choose by access pattern, not fashion.",
          "## Document stores\nDocuments hold nested JSON-like records: one booking with its items, notes, and status history in a single document. Reading the whole booking is one fast fetch. Good when records vary in shape and are usually read whole. Weak when you must join and aggregate across many documents in flexible ways.",
          "## Key-value stores",
          "The simplest model: a key maps to a value. Get session by token, get cart by customer id. Extremely fast and scalable, but you can only ask by key. Any other question needs another index you maintain yourself.",
          "## Wide-column stores",
          "Wide-column systems organise huge tables by partition key and sort within partitions: all sensor readings for device 7, ordered by time. They absorb millions of writes a second across many machines. Queries must follow the partition design; ad-hoc questions are painful.",
          "## Graph databases",
          "Graphs store nodes and relationships: customer ordered dish, dish contains ingredient, ingredient supplied by vendor. Questions like which customers are two steps from an allergen are natural traversals. Graphs shine when relationships are the question; they are overkill for simple record keeping.",
          "- Read whole varied records by id? Document.\n- Only get and put by key at huge speed? Key-value.\n- Massive time-series writes by device or user partition? Wide-column.\n- Multi-hop relationship questions? Graph.",
          "Honest default: if data is structured, relationships matter, and scale is moderate (even tens of millions of rows), a relational database with good indexes and JSON columns often beats a NoSQL choice made for imagined scale. Measure first."
        ],
        "example": "Menu items with varied options fit documents. Login sessions fit key-value with expiry. Fridge sensor readings for 10,000 devices fit wide-column partitioned by device and day. Allergy tracing from customer to dish to ingredient to supplier fits a graph. Bookings and payments stay relational.",
        "table": {
          "head": [
            "Type",
            "Access pattern",
            "Example",
            "Avoid when"
          ],
          "rows": [
            [
              "Document",
              "Read whole record by id",
              "Booking with items",
              "Flexible joins and aggregates"
            ],
            [
              "Key-value",
              "Get/put by key only",
              "Session, cart",
              "Questions without the key"
            ],
            [
              "Wide-column",
              "Partition + time range",
              "Sensor readings",
              "Ad-hoc queries"
            ],
            [
              "Graph",
              "Traverse relationships",
              "Allergy tracing",
              "Simple record keeping"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Choosing NoSQL for scale you do not have, losing transactions and joins you need.",
          "Designing wide-column tables before listing the exact queries.",
          "Storing everything as documents, then struggling to aggregate revenue."
        ],
        "architect": "Write the top five queries first, with keys and volumes. The storage type that makes those five queries natural is usually the right one.",
        "quiz": [
          {
            "q": "Sessions fetched only by token, expiring in 30 minutes. Best fit?",
            "options": [
              "Graph",
              "Key-value with expiry",
              "Wide-column",
              "Monthly file"
            ],
            "answer": 1,
            "why": "Pure key lookup plus expiry is key-value territory."
          },
          {
            "q": "Which question suits a graph?",
            "options": [
              "Total revenue last month",
              "Which customers ate dishes containing an ingredient from a recalled supplier?",
              "One booking by id",
              "Average temperature today"
            ],
            "answer": 1,
            "why": "Multi-hop relationship traversal is the graph strength."
          },
          {
            "q": "Wide-column design must start from:",
            "options": [
              "Table colour",
              "Partition key and the exact queries to serve",
              "Random columns",
              "The logo"
            ],
            "answer": 1,
            "why": "Queries outside the partition design are painful or impossible."
          }
        ]
      },
      {
        "id": "m3l3",
        "title": "Warehouse, Data Lake, and Lakehouse",
        "mins": 9,
        "goal": "Distinguish the three analytical platforms and what each optimises.",
        "tanglish": "Warehouse na neat-a arrange panna veedu; lake na ellame podura kulam; lakehouse na rendu nalladhum serndhadhu.",
        "body": [
          "Analytical platforms store history for questions. Three generations of design are in use, and real companies often run a blend.",
          "## Data warehouse",
          "A warehouse stores cleaned, modelled, structured tables, usually columnar, with strong SQL, governance, and predictable performance for dashboards. Data is shaped before or as it loads (schema-on-write). Cost is higher per TB than raw object storage, but questions are fast and trustworthy. Classic home for finance and executive reporting.",
          "## Data lake",
          "A lake stores raw and varied data — files, logs, images, JSON — in cheap object storage, structured later (schema-on-read). It keeps everything for future and machine learning use at low cost. The risk is the data swamp: thousands of undocumented files nobody trusts or can find.",
          "## Lakehouse",
          "A lakehouse adds warehouse features on top of lake storage: table formats with transactions, schema enforcement, time travel to older versions, and fast SQL engines, while keeping cheap open object storage. One copy can serve dashboards and machine learning instead of duplicating into two platforms.",
          "- Warehouse optimises: trusted SQL performance and governance.\n- Lake optimises: cheap retention of everything, any shape.\n- Lakehouse optimises: both, with open formats and one copy.",
          "Numbers help: object storage may cost roughly 20 to 25 dollars per TB per month, while warehouse storage plus compute for heavy querying can be many times more — but a slow, untrusted lake that analysts avoid is the most expensive option of all. Include people time in cost.",
          "Governance decides success in all three: catalog of datasets, owners, quality checks, access control, and lineage. Technology without a catalog becomes a swamp in any architecture."
        ],
        "example": "A hotel group lands raw bookings, payments, logs, and sensor files in object storage. Curated lakehouse tables (bookings_clean, revenue_daily) serve owner dashboards with SQL and time travel for audit, while data scientists read the same tables for demand forecasting. No second copy in a separate warehouse is needed.",
        "table": {
          "head": [
            "",
            "Warehouse",
            "Lake",
            "Lakehouse"
          ],
          "rows": [
            [
              "Storage",
              "Managed columnar",
              "Object storage files",
              "Object storage + table format"
            ],
            [
              "Schema",
              "On write, strict",
              "On read, flexible",
              "Enforced, can evolve"
            ],
            [
              "Best for",
              "Trusted dashboards",
              "Everything, ML raw data",
              "Dashboards + ML, one copy"
            ],
            [
              "Main risk",
              "Cost, rigidity",
              "Data swamp",
              "Newer tooling, skill needs"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Building a lake with no catalog, owners, or quality checks — a swamp.",
          "Duplicating the same data into lake and warehouse with no sync rule.",
          "Comparing storage price only, ignoring query and people cost."
        ],
        "architect": "Decide by trust and use: who queries, with what skill, and what happens if the number is wrong? Then pick the platform; add catalog and ownership on day one.",
        "quiz": [
          {
            "q": "A data swamp is:",
            "options": [
              "A fast warehouse",
              "A lake of undocumented, untrusted files nobody can use",
              "A type of sensor",
              "A backup"
            ],
            "answer": 1,
            "why": "Without catalog and governance, cheap storage becomes unusable."
          },
          {
            "q": "Lakehouse adds to lake storage:",
            "options": [
              "Only images",
              "Transactions, schema enforcement, and time travel via table formats",
              "No SQL",
              "Higher cost for fun"
            ],
            "answer": 1,
            "why": "Warehouse-like table behaviour on open object storage."
          },
          {
            "q": "Warehouse schema is typically:",
            "options": [
              "On read, anything goes",
              "On write, cleaned and modelled before querying",
              "Absent",
              "Random"
            ],
            "answer": 1,
            "why": "Shaping early gives trusted, fast dashboard queries."
          }
        ]
      },
      {
        "id": "m3l4",
        "title": "OLTP vs OLAP Storage and the Decision Table",
        "mins": 8,
        "goal": "Use a repeatable decision table instead of debating tools from memory.",
        "tanglish": "Tool name paakaama, velai enna nu paathu storage choose pandradhu dhaan architect velai.",
        "body": [
          "OLTP and OLAP storage differ inside, not just in name. OLTP stores rows together because transactions read and write whole records: all columns of booking B-9182. OLAP stores columns together because analysis reads few columns across millions of rows: only date, hotel, and amount to compute revenue.",
          "Columnar storage compresses extremely well because similar values sit together: a million rows of city names with 20 distinct cities compress to almost nothing. It also skips unread columns entirely. Row storage wins when you need the whole record fast and update it often.",
          "## A decision sequence",
          "- 1. What are the top queries, exactly, with keys and filters?\n- 2. Read pattern: single record, range scan, full aggregation, or relationship traversal?\n- 3. Write pattern: how many per second, updates or appends only?\n- 4. Consistency: must two records change together atomically (payment and booking)?\n- 5. Scale and growth: rows today, in 2 years, retention period?\n- 6. Freshness, availability, and cost limits?",
          "Worked sizing: 5,000 bookings a day is 1.8 million a year. Even 10 years is 18 million rows — small for a relational database. A national platform at 1 million bookings a day is 365 million a year; analytical scans then justify columnar lakehouse tables, while live booking still needs a transactional store, possibly sharded.",
          "Sharding splits data across machines by a key like hotel_id or region when one machine cannot hold write load. It adds hard problems: cross-shard joins, rebalancing, and global uniqueness. Delay sharding until measurements demand it; vertical scaling and good indexes carry many systems surprisingly far.",
          "The output of this lesson is a habit: never answer which database without the six questions. Tools change every few years; access patterns and trade-offs endure."
        ],
        "example": "Two teams ask for a database. Team A: 300 bookings a day, exact transactions, owner reports hourly. Answer: one relational database plus scheduled analytical copies. Team B: 1 million events a second from devices, time-range queries by device. Answer: streaming into wide-column or lakehouse storage. Same question, opposite answers, both correct.",
        "table": {
          "head": [
            "Signal",
            "Points to OLTP row store",
            "Points to OLAP columnar"
          ],
          "rows": [
            [
              "Query shape",
              "One record by id",
              "Aggregate millions of rows"
            ],
            [
              "Columns read",
              "Most of the row",
              "Few columns"
            ],
            [
              "Updates",
              "Frequent, exact",
              "Append-mostly, batch corrections"
            ],
            [
              "Consistency",
              "Atomic multi-row",
              "Eventual is often fine"
            ],
            [
              "Example",
              "Confirm token 42",
              "Revenue by city by month"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Sharding before measuring; it multiplies complexity early.",
          "Choosing by popularity instead of top queries and write rate.",
          "Forgetting growth and retention in sizing: today is not the design point."
        ],
        "architect": "Keep a one-page decision table per system: queries, read/write pattern, consistency, scale, freshness, cost. Review it when any number grows ten times.",
        "quiz": [
          {
            "q": "Columnar storage is fast for revenue by month because:",
            "options": [
              "It reads every column of every row",
              "It reads only date and amount columns, highly compressed",
              "It uses no disk",
              "It deletes old data"
            ],
            "answer": 1,
            "why": "Few columns across many rows is the columnar sweet spot."
          },
          {
            "q": "5,000 bookings a day for 10 years is about:",
            "options": [
              "18 million rows",
              "18 billion rows",
              "50,000 rows",
              "1.8 million rows total"
            ],
            "answer": 0,
            "why": "5,000 x 365 x 10 is about 18 million — modest for relational storage."
          },
          {
            "q": "Shard only when:",
            "options": [
              "A blog recommends it",
              "Measured write or size limits demand it",
              "The team is bored",
              "Data is small"
            ],
            "answer": 1,
            "why": "Sharding adds joins, rebalancing, and uniqueness pain; delay until needed."
          }
        ]
      }
    ]
  },
  {
    "id": "m4",
    "num": 4,
    "title": "Data Modeling",
    "tagline": "Shape data so questions are easy and mistakes are hard",
    "icon": "⬢",
    "lessons": [
      {
        "id": "m4l1",
        "title": "Entities, Relationships, and Keys",
        "mins": 9,
        "goal": "Model a business domain with entities, attributes, relationships, and keys.",
        "tanglish": "Entity na oru mukkiyamaana porul; key na adha thaniya adaiyaalam kaattum number.",
        "body": [
          "Data modeling is deciding what things exist, what facts you keep about them, and how they connect — before creating tables. A good model makes correct questions easy and wrong data hard to store.",
          "## Core vocabulary",
          "- Entity: a thing you track — customer, hotel, booking, table, payment, dish.\n- Attribute: a fact about an entity — booking party_size, payment amount.\n- Relationship: how entities connect — a customer makes many bookings; a booking belongs to one hotel.\n- Primary key: the unique identifier of a row — booking_id B-9182. It never repeats and ideally never changes meaning.\n- Foreign key: a column pointing to another table's primary key — booking.hotel_id points to hotel.hotel_id. The database can enforce that the hotel exists.\n- Natural key vs surrogate key: a natural key exists in the real world (hotel licence number); a surrogate key is invented by the system (hotel_id 17). Surrogates are stable when real-world identifiers change or are reused.",
          "Cardinality matters: one-to-many (hotel to bookings), many-to-many (booking to dishes, resolved with a booking_item table holding quantity and price), one-to-one (booking to its payment receipt, sometimes). Drawing these prevents storing dish lists as comma text in one column.",
          "Keys also drive performance and correctness. The primary key is indexed for fast lookup. Foreign keys protect integrity but need indexes too, or joins and deletes slow down. Unique constraints encode business rules: one active token per customer per hotel can be enforced by the database, not just hoped for in app code.",
          "Modeling steps: list entities from business language, add attributes, draw relationships with cardinality, choose keys, then test with real questions: show today's waiting parties per hotel; show a customer's last 10 bookings with amounts. If a question needs awkward text parsing, the model is wrong."
        ],
        "example": "Entities: customer, hotel, booking, booking_item, dish, payment. Booking belongs to one customer and one hotel. Booking_item connects booking and dish with quantity and unit price, because a booking has many dishes and a dish appears in many bookings. Payment references booking_id, so money always traces to a booking.",
        "table": {
          "head": [
            "Entity",
            "Primary key",
            "Key relationships"
          ],
          "rows": [
            [
              "customer",
              "customer_id",
              "Makes many bookings"
            ],
            [
              "hotel",
              "hotel_id",
              "Has many bookings and tables"
            ],
            [
              "booking",
              "booking_id",
              "Belongs to customer and hotel"
            ],
            [
              "booking_item",
              "booking_id + dish_id",
              "Quantity and price per dish"
            ],
            [
              "payment",
              "payment_id",
              "Belongs to one booking"
            ]
          ]
        },
        "code": "CREATE TABLE hotel (\n  hotel_id BIGINT PRIMARY KEY,\n  name VARCHAR(120) NOT NULL,\n  city VARCHAR(80) NOT NULL\n);\n\nCREATE TABLE booking (\n  booking_id BIGINT PRIMARY KEY,\n  hotel_id BIGINT NOT NULL REFERENCES hotel(hotel_id),\n  customer_id BIGINT NOT NULL,\n  party_size INT NOT NULL CHECK (party_size BETWEEN 1 AND 20),\n  status VARCHAR(20) NOT NULL,\n  created_at TIMESTAMP NOT NULL\n);\n\nCREATE INDEX idx_booking_hotel_created\n  ON booking (hotel_id, created_at);",
        "mistakes": [
          "Storing lists as comma-separated text in one column.",
          "Using a changeable natural value (phone number) as the primary key everywhere.",
          "No foreign keys or unique constraints, so orphan and duplicate rows accumulate."
        ],
        "architect": "Model from business language and test with real questions. Let the database enforce rules with keys and constraints; application code alone will eventually be bypassed.",
        "quiz": [
          {
            "q": "Booking to dishes is many-to-many. Correct design?",
            "options": [
              "Comma list of dish names in booking",
              "A booking_item table with booking_id, dish_id, quantity, price",
              "One column per dish, dish1 to dish50",
              "Store dishes in the payment table"
            ],
            "answer": 1,
            "why": "A junction table holds the relationship plus its own facts like quantity."
          },
          {
            "q": "A surrogate key is:",
            "options": [
              "A key copied from a licence",
              "A system-invented stable identifier like hotel_id 17",
              "A duplicate row",
              "A password"
            ],
            "answer": 1,
            "why": "Surrogates stay stable when real-world identifiers change."
          },
          {
            "q": "Foreign keys mainly protect:",
            "options": [
              "Chart colours",
              "Referential integrity — referenced rows must exist",
              "Network speed",
              "File size only"
            ],
            "answer": 1,
            "why": "A booking cannot point to a hotel that does not exist."
          }
        ]
      },
      {
        "id": "m4l2",
        "title": "Normalization: 1NF to BCNF Without Fear",
        "mins": 10,
        "goal": "Remove redundancy step by step so each fact is stored once.",
        "tanglish": "Orey fact-a pala edathula vecha dhaan prachanai; normalization adha pirichu orey edathula veikkum.",
        "body": [
          "Normalization organises tables so each fact is stored once, in the table it belongs to. It prevents update anomalies: change a hotel's city in one place, not in 50,000 booking rows where you will miss some.",
          "## The forms, practically",
          "- 1NF (first normal form): atomic values, no repeating groups. One dish per booking_item row, not dish1, dish2, dish3 columns or comma lists.\n- 2NF: every non-key column depends on the whole primary key. In booking_item (booking_id + dish_id), dish_name depends only on dish_id, so it belongs in the dish table, not repeated on every item row.\n- 3NF: non-key columns depend only on the key, not on other non-key columns. If booking stores hotel_id and hotel_city, city depends on hotel, so move city to the hotel table.\n- BCNF: a stricter 3NF — every determinant is a candidate key. It fixes rare cases where overlapping keys let a non-key fact determine part of a key. In practice, reaching solid 3NF covers most business systems; know BCNF exists for tricky key overlaps.",
          "Redundancy is not just wasted space. If hotel city is copied into bookings and the hotel corrects its city, old bookings disagree with new ones and reports split one hotel into two cities. Stored once, the fact cannot disagree with itself.",
          "Normalization has a cost: more joins to answer questions. For OLTP that cost is small and correctness wins. For analytics, controlled denormalization (next lesson) trades redundancy for scan speed, with pipelines keeping copies consistent.",
          "Test your design with anomalies: can you insert a new hotel with no bookings? Delete the last booking without losing the hotel? Update a dish price without touching history? Note: historical booking_item unit_price must stay as charged, so it correctly lives on the item row, not only in the dish table."
        ],
        "example": "Bad table: booking(booking_id, hotel_name, hotel_city, dish_names_csv, customer_phone). Hotel city repeats on every booking; dish names are a comma list; a phone change must update thousands of rows. Normalized: hotel, customer, booking, dish, booking_item — each fact once, history price kept on booking_item.",
        "table": {
          "head": [
            "booking_id",
            "hotel",
            "hotel_city",
            "dishes (bad)"
          ],
          "rows": [
            [
              "B-9182",
              "Hotel A",
              "Chennai",
              "Dosa, Coffee"
            ],
            [
              "B-9183",
              "Hotel A",
              "Chennai",
              "Idli"
            ],
            [
              "B-9184",
              "Hotel A",
              "Madras (typo copy)",
              "Dosa"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Repeating hotel or customer facts on every booking row.",
          "Comma lists and dish1/dish2 columns instead of child rows.",
          "Normalizing away historical price, so old bills change when menu prices change."
        ],
        "architect": "Ask for every column: what does this fact depend on? Store it with that key and nowhere else in operational tables. Deliberate copies belong to analytics, maintained by pipelines.",
        "quiz": [
          {
            "q": "Hotel city stored on every booking violates mainly:",
            "options": [
              "1NF atomicity",
              "3NF — city depends on hotel, not on booking",
              "No rule",
              "BCNF only in graphs"
            ],
            "answer": 1,
            "why": "Transitive dependency: booking to hotel to city. Move city to hotel."
          },
          {
            "q": "Why keep unit_price on booking_item if dish has a price?",
            "options": [
              "To waste space",
              "History: the charged price must not change when menu price changes",
              "It is required by 1NF",
              "No reason"
            ],
            "answer": 1,
            "why": "The charged price is a fact of the booking event, not of today's menu."
          },
          {
            "q": "A comma list of dishes in one column breaks:",
            "options": [
              "3NF only",
              "1NF — values must be atomic",
              "No form",
              "Foreign keys only"
            ],
            "answer": 1,
            "why": "Repeating groups and lists are exactly what 1NF removes."
          }
        ]
      },
      {
        "id": "m4l3",
        "title": "Dimensional Modeling: Facts, Dimensions, Star Schema",
        "mins": 10,
        "goal": "Design analytics tables that answer business questions fast and clearly.",
        "tanglish": "Fact na nadandha vishayam number-oda; dimension na adha eppadi pirichu paakanum nu sollum details.",
        "body": [
          "Analytics modeling flips the goal: not update correctness, but fast, clear answers to grouping questions. Dimensional modeling, popularised for warehouses, uses fact and dimension tables in a star schema.",
          "## Facts and dimensions",
          "A fact table holds measurable events at a declared grain: one row per booking, or one row per booking item. Measures are numbers you aggregate: amount, wait_minutes, party_size, quantity. Fact tables grow large — 365 million rows a year at 1 million bookings a day — and are mostly append-only.",
          "Dimension tables hold descriptive context: dim_hotel (name, city, cuisine), dim_customer (segment, home city), dim_date (day, week, month, festival flag), dim_dish (category, veg flag). Dimensions are smaller and change slowly.",
          "A star schema joins one fact table directly to its dimensions. Queries read like the business question: sum amount from fact_booking joined to dim_date and dim_hotel, group by month and city. A snowflake schema further normalizes dimensions into sub-tables (city into a region table); it saves space but adds joins and complexity, so stars are usually preferred for query clarity.",
          "Grain is the most important sentence in the design: one row per what? Mixing grains — some rows per booking, some per item — silently double-counts amounts. Declare grain, enforce it with keys, and document it on the table.",
          "Denormalization here is deliberate: dim_hotel carries city and region names repeated, fact tables may carry a few copied attributes for speed. Pipelines rebuild or update these copies consistently; humans never edit them by hand. That is the difference between designed redundancy and accidental redundancy.",
          "Conformed dimensions — one shared dim_date and dim_hotel used by bookings, payments, and inventory facts — let the business compare across processes with the same definitions. Without them, every team invents its own month and city logic."
        ],
        "example": "fact_booking_item: one row per dish ordered, measures quantity and amount, keys to dim_date, dim_hotel, dim_dish, dim_customer. Question: veg dish revenue by city this festival week — join three dimensions, filter, group. No text parsing, no ambiguity about grain.",
        "table": {
          "head": [
            "Table",
            "Grain / content",
            "Example measures or attributes"
          ],
          "rows": [
            [
              "fact_booking",
              "One row per booking",
              "wait_minutes, party_size, amount"
            ],
            [
              "fact_booking_item",
              "One row per dish ordered",
              "quantity, line_amount"
            ],
            [
              "dim_hotel",
              "One row per hotel version",
              "city, cuisine, region"
            ],
            [
              "dim_date",
              "One row per day",
              "month, week, festival flag"
            ],
            [
              "dim_dish",
              "One row per dish",
              "category, veg flag"
            ]
          ]
        },
        "code": "SELECT d.month_name, h.city, SUM(f.amount) AS revenue\nFROM fact_booking f\nJOIN dim_date d ON d.date_key = f.date_key\nJOIN dim_hotel h ON h.hotel_key = f.hotel_key\nWHERE d.year = 2026\nGROUP BY d.month_name, h.city\nORDER BY d.month_name, revenue DESC;",
        "mistakes": [
          "Undeclared grain, mixing per-booking and per-item rows in one fact table.",
          "Snowflaking everything until queries need eight joins and nobody trusts them.",
          "Each team building its own date and hotel dimensions with different definitions."
        ],
        "architect": "Start dimensional design with the grain sentence and the business questions. If a question cannot be written as fact plus dimensions plus filters, the model needs work.",
        "quiz": [
          {
            "q": "Grain means:",
            "options": [
              "A type of rice in dishes",
              "What one fact row represents, for example one row per booking",
              "Table colour",
              "Compression level"
            ],
            "answer": 1,
            "why": "Grain prevents double counting and defines every measure."
          },
          {
            "q": "Star schema joins:",
            "options": [
              "Facts to facts only",
              "One fact table directly to dimension tables",
              "Dimensions in a circle",
              "Nothing"
            ],
            "answer": 1,
            "why": "Direct fact-to-dimension joins keep queries clear and fast."
          },
          {
            "q": "Denormalization in analytics is acceptable when:",
            "options": [
              "Humans edit copies by hand",
              "Pipelines maintain copies consistently for query speed",
              "Nobody knows copies exist",
              "It replaces all keys"
            ],
            "answer": 1,
            "why": "Designed, pipeline-maintained redundancy differs from accidental copies."
          }
        ]
      },
      {
        "id": "m4l4",
        "title": "Slowly Changing Dimensions, Data Vault, Design Steps",
        "mins": 10,
        "goal": "Handle history in dimensions, know Data Vault basics, and follow a design checklist.",
        "tanglish": "Hotel city maarina pazhaya report enna aagum? History eppadi veikkardhu nu dhaan SCD sollum.",
        "body": [
          "Dimensions change: a hotel moves city, a customer changes segment, a dish changes category. Slowly changing dimension (SCD) types decide what history survives.",
          "## SCD types 1, 2, and 3",
          "- Type 1: overwrite. Hotel city becomes the new city everywhere, including old reports. Simple; history is lost. Fine for correcting typos.\n- Type 2: new row with effective dates. dim_hotel has two rows for hotel 17: Chennai valid 2024 to 2026, Madurai from 2026, with is_current flag. Old bookings join the version true at booking time. This is the workhorse for auditable history.\n- Type 3: keep previous value in another column (current_city, previous_city). Only one step of history; rarely enough, but simple for specific needs.",
          "Type 2 needs surrogate keys per version, effective_from and effective_to dates, and fact rows pointing to the version key correct at event time. That join logic must be tested with boundary dates.",
          "## Data Vault basics",
          "Data Vault is a modeling approach for large, auditable, multi-source warehouses. Hubs hold business keys (hotel licence number), links hold relationships (booking to hotel), satellites hold descriptive attributes with load timestamps and history. It absorbs source changes and new sources with low rework and full audit trail, at the cost of more tables and joins; serving layers (stars) are usually built on top for analysts.",
          "Choose: dimensional stars for direct analyst use; Data Vault when many sources, strict audit, and frequent change dominate, with stars as the presentation layer. They combine well; they are not enemies.",
          "## Schema design steps",
          "- 1. List business questions and decisions. 2. Declare grain and entities. 3. Choose keys and relationships. 4. Normalize operational tables; design facts and dimensions for analytics. 5. Decide history handling (SCD type) per attribute. 6. Add constraints, indexes for top queries, and partitioning for growth. 7. Test with real questions, boundary dates, duplicates, and volume estimates. 8. Document definitions, owners, and freshness on every table."
        ],
        "example": "Hotel 17 relocates from Chennai to Madurai on 1 April 2026. With SCD Type 2, March revenue reports under Chennai and April under Madurai, and rerunning March next year gives the same answer. With Type 1 overwrite, March history silently moves to Madurai and finance cannot reconcile.",
        "table": {
          "head": [
            "SCD type",
            "History kept",
            "Use when"
          ],
          "rows": [
            [
              "Type 1 overwrite",
              "None",
              "Typo corrections, no audit need"
            ],
            [
              "Type 2 new row + dates",
              "Full versions",
              "Auditable reporting, most cases"
            ],
            [
              "Type 3 previous column",
              "One prior value",
              "Simple before/after need only"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Type 1 overwriting attributes that finance needs historically.",
          "Type 2 rows without effective dates or a current flag, making joins guesswork.",
          "Choosing Data Vault or star by fashion instead of source count, audit, and analyst needs."
        ],
        "architect": "For every dimension attribute ask: if this changes, must old reports stay as they were? That single answer selects the SCD type. Document it per attribute, not per table guesswork.",
        "quiz": [
          {
            "q": "Hotel moves city; old reports must not change. Use:",
            "options": [
              "SCD Type 1",
              "SCD Type 2 with effective dates",
              "Delete the hotel",
              "SCD Type 3 always"
            ],
            "answer": 1,
            "why": "Versioned rows preserve history and rerun stability."
          },
          {
            "q": "In Data Vault, satellites hold:",
            "options": [
              "Only keys",
              "Descriptive attributes with history and load time",
              "Dashboards",
              "Passwords"
            ],
            "answer": 1,
            "why": "Hubs hold keys, links relationships, satellites descriptive history."
          },
          {
            "q": "First step in schema design is:",
            "options": [
              "Pick a tool logo",
              "List business questions and decisions",
              "Create 100 tables",
              "Buy storage"
            ],
            "answer": 1,
            "why": "Questions and grain drive every later modeling choice."
          }
        ]
      }
    ]
  },
  {
    "id": "m5",
    "num": 5,
    "title": "Inside a Database",
    "tagline": "Pages, logs, transactions, and why your data survives crashes",
    "icon": "⚙",
    "lessons": [
      {
        "id": "m5l1",
        "title": "Pages, Blocks, and the Buffer Pool",
        "mins": 8,
        "goal": "See how databases store rows on disk and cache them in memory.",
        "tanglish": "Database data-va page page-a veikkum; adikkadi thevai padura page memory-la irukkum.",
        "body": [
          "A database does not store rows one by one on disk. It groups them into fixed-size pages (also called blocks), commonly 8 KB or 16 KB. A page holds many rows plus a small header and free-space map. Reading one booking usually reads its whole page from disk into memory.",
          "## Why pages",
          "Disks and SSDs are fast at sequential chunks and slower at tiny random reads. Pages match that reality: one read brings neighbouring rows that are likely needed soon. Indexes are also page trees: a B-tree index over 100 million rows may be only 3 to 4 levels deep, so finding a row needs a few page reads, often cached.",
          "## The buffer pool",
          "The buffer pool (or buffer cache) is RAM reserved for hot pages. When a query needs a page, the database checks memory first. A buffer hit takes microseconds; a disk read may take 0.1 to 10 milliseconds depending on device and load. That 100-times gap is why memory sizing matters.",
          "- Working set: the pages your workload touches repeatedly. If it fits in the buffer pool, most reads never touch disk.\n- Eviction: when memory fills, least-recently-used style rules remove colder pages. Dirty pages (changed in memory) must be written back before eviction completes.\n- A sudden full-table report can flood the pool with cold pages and evict hot booking pages — another reason analytics runs elsewhere.",
          "Row size has page consequences. A booking row of 200 bytes fits about 40 rows in an 8 KB page after overhead. Adding a 2 KB notes column to every row cuts that to about 4 rows per page, multiplying reads for queries that never need notes. Store bulky rarely-read data separately.",
          "Fragmentation and fill factor: updates that grow rows and deletes leave gaps. Maintenance (vacuum, rebuild, reorganize depending on engine) reclaims space. Architects watch table size versus live row count to spot bloat."
        ],
        "example": "A bookings table has 10 million rows at about 200 bytes each: roughly 2 GB of pages. The hot working set — today's bookings and index pages — may be only 200 MB and fits easily in a 4 GB buffer pool, so live lookups are memory-fast. A report scanning all 2 GB evicts hot pages and slows bookings, proving the OLTP and OLAP separation point.",
        "table": {
          "head": [
            "Concept",
            "Size or speed",
            "Why it matters"
          ],
          "rows": [
            [
              "Page",
              "8 KB or 16 KB",
              "Unit of disk read and write"
            ],
            [
              "B-tree depth",
              "3 to 4 levels at 100M rows",
              "Few page reads per lookup"
            ],
            [
              "Buffer hit",
              "Microseconds",
              "Hot data stays in RAM"
            ],
            [
              "Disk read",
              "0.1 to 10 ms",
              "100x slower than memory"
            ],
            [
              "Working set",
              "Hot pages in use",
              "Should fit the buffer pool"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Adding bulky text columns to hot tables that every query must drag through pages.",
          "Sizing memory without estimating the working set.",
          "Letting giant reports flood the buffer pool of the live system."
        ],
        "architect": "Estimate row size, rows per page, table pages, and working set before choosing hardware. Most database slowness is page traffic you can predict with arithmetic.",
        "quiz": [
          {
            "q": "A database reads one booking. It typically loads:",
            "options": [
              "One byte",
              "The whole page containing the row",
              "The entire table always",
              "Nothing"
            ],
            "answer": 1,
            "why": "Pages are the unit of storage and I/O."
          },
          {
            "q": "Buffer pool hits are fast because:",
            "options": [
              "Disk is faster than RAM",
              "The page is already in memory, avoiding disk reads",
              "Queries skip indexes",
              "Rows are deleted"
            ],
            "answer": 1,
            "why": "Memory access is roughly 100 times faster than disk here."
          },
          {
            "q": "A 2 KB notes column on every row mainly hurts by:",
            "options": [
              "Improving compression",
              "Reducing rows per page and multiplying page reads",
              "Changing the logo",
              "Nothing at all"
            ],
            "answer": 1,
            "why": "Fat rows mean fewer rows per page and more I/O for unrelated queries."
          }
        ]
      },
      {
        "id": "m5l2",
        "title": "WAL, Redo, and Checkpoints: Surviving Crashes",
        "mins": 9,
        "goal": "Understand write-ahead logging and how recovery restores committed work.",
        "tanglish": "Crash aanaalum committed data pogama irukka, first log-la ezhudhi apram dhaan table-la ezhudhum.",
        "body": [
          "Power can fail mid-write. Databases survive this with a write-ahead log, called WAL or redo log: before changing data pages, the change is described in an append-only log file and that log write is forced to durable storage. Only then is the transaction acknowledged as committed.",
          "## The sequence",
          "- 1. A transaction updates booking B-9182 status to SEATED in memory pages.\n- 2. A log record describing the change, with a log sequence number (LSN), is appended to the WAL and flushed to disk.\n- 3. The customer or app receives success. The data page itself may still be only in memory — that is fine, because the log can redo the change.\n- 4. Later, a background writer flushes dirty pages to the data files at a calmer pace, batching writes efficiently.",
          "Writing log sequentially is fast; writing scattered data pages on every transaction would be slow. WAL gives both speed and durability — the D in ACID.",
          "## Checkpoints and recovery",
          "A checkpoint records that all changes up to a certain LSN are safely in data files, so old log segments can be archived or recycled. After a crash, recovery replays (redoes) log records after the last checkpoint to bring pages up to date, then rolls back any transactions that never committed.",
          "Checkpoint frequency is a trade-off: rare checkpoints mean faster steady running but longer recovery replay; frequent checkpoints shorten recovery but add write load. Teams set recovery time targets — for example database back within 5 minutes — and tune checkpoints and log archiving to meet them.",
          "WAL also powers replication and CDC: replicas and change streams apply the same log records in order. That is why log-based CDC in Module 2 is so reliable — it reads the database's own durable history.",
          "Operational rules follow: never put WAL and data on storage that lies about flushing; monitor log disk space because a full log disk stops writes; test restore and recovery, because an untested backup is a hope, not a plan."
        ],
        "example": "At 7:31 PM a booking is marked SEATED and the app confirms. At 7:31:02 power fails before the data page reaches disk. On restart, recovery replays the WAL record for B-9182, so the seated status survives. A second transaction that had not committed before the crash is rolled back cleanly.",
        "table": {
          "head": [
            "Mechanism",
            "Job",
            "If missing"
          ],
          "rows": [
            [
              "WAL / redo log",
              "Durable record before commit ack",
              "Committed work lost in crash"
            ],
            [
              "Checkpoint",
              "Marks log safely in data files",
              "Recovery replays forever, log grows"
            ],
            [
              "Redo",
              "Reapply committed changes",
              "Pages stay stale after crash"
            ],
            [
              "Rollback",
              "Undo uncommitted changes",
              "Half-finished work visible"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Acknowledging success before the log is durable, breaking durability promises.",
          "Letting the log disk fill up; writes then stop hard.",
          "Never testing crash recovery and restore time."
        ],
        "architect": "Ask every database design: where is the log, how is flush guaranteed, what is the recovery time target, and when was restore last tested? Durability is a tested property, not a brochure word.",
        "quiz": [
          {
            "q": "Write-ahead means:",
            "options": [
              "Write data pages first, log later",
              "Log record is durable before the change is acknowledged",
              "Write to a notebook",
              "Skip writing"
            ],
            "answer": 1,
            "why": "The log goes first so committed work can be redone after a crash."
          },
          {
            "q": "A checkpoint mainly:",
            "options": [
              "Deletes tables",
              "Marks changes safely in data files so old log can be recycled and recovery is shorter",
              "Speeds up charts",
              "Backs up to email"
            ],
            "answer": 1,
            "why": "Checkpoints bound recovery replay work."
          },
          {
            "q": "After a crash, uncommitted transactions are:",
            "options": [
              "Kept as final",
              "Rolled back",
              "Sent to customers",
              "Converted to reports"
            ],
            "answer": 1,
            "why": "Redo committed work, undo uncommitted work."
          }
        ]
      },
      {
        "id": "m5l3",
        "title": "ACID, Transactions, and Isolation Levels",
        "mins": 10,
        "goal": "Guarantee all-or-nothing work and choose how concurrent transactions see each other.",
        "tanglish": "Transaction na ella step-um serndhu success aaganum, illana ellame cancel — adhu dhaan ACID.",
        "body": [
          "A transaction groups steps that must succeed or fail together: debit the customer, credit the hotel, mark booking paid. If the middle step fails, none of the steps should remain. ACID names four guarantees databases provide for transactions.",
          "## ACID",
          "- Atomicity: all steps happen or none do. No half-paid bookings.\n- Consistency: rules and constraints hold before and after — amounts balance, foreign keys valid.\n- Isolation: concurrent transactions do not corrupt each other's view, to a chosen level (below).\n- Durability: once committed and acknowledged, the result survives crashes — via the WAL from the previous lesson.",
          "## Isolation levels and anomalies",
          "Stricter isolation prevents more anomalies but can reduce concurrency. Levels from weakest to strongest in standard terms: read uncommitted, read committed, repeatable read, serializable. Real engines implement these with locks or MVCC, covered next lesson.",
          "- Dirty read: seeing another transaction's uncommitted change that later rolls back.\n- Non-repeatable read: reading a row twice in one transaction and getting different values because someone updated it.\n- Phantom: re-running a range query and seeing new rows appear that match the condition.",
          "Read committed is a common default: you only see committed data, but values can change between reads. Serializable makes concurrent transactions behave as if run one after another — safest, with more aborts or waiting under contention. Choose per workload: payment allocation may need serializable care; a dashboard read usually does not.",
          "Keep transactions short. A transaction holding locks while waiting for a human to click, or while calling a slow external API for 30 seconds, blocks others and invites deadlocks. Do slow work outside, then transact quickly.",
          "Idempotency returns here: if a payment request times out, the customer retries. A unique payment reference constraint ensures the retry cannot charge twice, even across transactions."
        ],
        "example": "Two customers try to book the last table for 4 at the same second. Both transactions check availability. Without proper isolation and constraints, both see one table free and both commit — double booking. With a unique constraint or serializable allocation, one succeeds and the other gets a clean sold-out response.",
        "table": {
          "head": [
            "Level",
            "Dirty read",
            "Non-repeatable read",
            "Phantom"
          ],
          "rows": [
            [
              "Read uncommitted",
              "Possible",
              "Possible",
              "Possible"
            ],
            [
              "Read committed",
              "Prevented",
              "Possible",
              "Possible"
            ],
            [
              "Repeatable read",
              "Prevented",
              "Prevented",
              "Possible in standard, often prevented in engines"
            ],
            [
              "Serializable",
              "Prevented",
              "Prevented",
              "Prevented"
            ]
          ]
        },
        "code": "BEGIN;\nUPDATE booking SET status = 'PAID' WHERE booking_id = 9182;\nINSERT INTO payment (payment_id, booking_id, amount, reference)\nVALUES (501, 9182, 1240, 'pay-ref-9182');\nCOMMIT;\n-- If any step fails, issue ROLLBACK instead:\n-- neither change remains.",
        "mistakes": [
          "Long transactions that wait on humans or slow APIs while holding locks.",
          "Assuming read committed prevents double booking without constraints.",
          "No unique reference on payments, so retries charge twice."
        ],
        "architect": "Name the invariant (one table, one booking; money balances) and pick isolation plus constraints that enforce it under concurrency. Test with simultaneous transactions, not just single-user clicks.",
        "quiz": [
          {
            "q": "Atomicity means:",
            "options": [
              "Fast queries",
              "All steps of a transaction happen or none do",
              "Data is small",
              "Backups exist"
            ],
            "answer": 1,
            "why": "No half-finished transactions remain."
          },
          {
            "q": "Seeing uncommitted data that later rolls back is a:",
            "options": [
              "Phantom",
              "Dirty read",
              "Checkpoint",
              "Cache hit"
            ],
            "answer": 1,
            "why": "Dirty reads expose work that may never commit."
          },
          {
            "q": "Best practice for transaction length:",
            "options": [
              "Hold locks during a 30-second API call",
              "Keep transactions short; do slow work outside",
              "Never commit",
              "One transaction per day"
            ],
            "answer": 1,
            "why": "Long transactions block others and invite deadlocks."
          }
        ]
      },
      {
        "id": "m5l4",
        "title": "MVCC, Locks, and Deadlocks",
        "mins": 9,
        "goal": "See how readers and writers coexist, and how deadlocks are prevented and resolved.",
        "tanglish": "MVCC-la reader writer-a block panna maatan; lock order maari poana dhaan deadlock varum.",
        "body": [
          "Many users read and write at once. Databases coordinate them with locks, with multi-version concurrency control (MVCC), or both. Understanding this explains most mysterious slowness and occasional transaction aborts.",
          "## Locks",
          "A lock reserves access: shared locks allow many readers; exclusive locks allow one writer. Row locks are fine-grained and allow high concurrency; table locks are coarse and block broadly. Lock waits queue up: one long transaction updating a hot row can make 100 others wait, which looks like the database is slow when it is really one blocker.",
          "## MVCC",
          "MVCC keeps multiple versions of a row. A reader sees the version committed as of its snapshot time, while a writer creates a newer version without blocking the reader. Readers do not block writers and writers do not block readers — the big MVCC promise. Old versions are cleaned up when no active transaction needs them; long-running transactions delay cleanup and cause version bloat.",
          "Snapshot reading also gives consistent reports: a report transaction sees data as of its start time, even while bookings continue. That consistency is valuable, but a report left open for hours pins old versions and grows storage.",
          "## Deadlocks",
          "A deadlock is a cycle: transaction A locks booking 1 and wants payment 9; transaction B locks payment 9 and wants booking 1. Neither can proceed. The database detects the cycle, chooses a victim, and aborts it so the other completes. The application must retry the victim safely — idempotency again.",
          "- Prevent: always lock rows in the same order (for example by booking_id ascending), keep transactions short, and index foreign keys so locks stay narrow.\n- Detect: monitor deadlock counts and lock wait time as health metrics, not surprises.\n- Recover: automatic retry with small backoff for deadlock victims; never show a raw deadlock error to a customer as final failure.",
          "Hot rows deserve design attention: a single counter row updated by every booking serialises the whole system. Alternatives include sharded counters summed on read, or deriving counts from events. Architects look for hot rows before launch day traffic finds them."
        ],
        "example": "At dinner peak, 80 customers read queue status (MVCC snapshots, no blocking) while staff update bookings (new versions). Two payment transactions lock booking and payment rows in opposite orders and deadlock; the database aborts one, the app retries it automatically within a second, and the customer sees only a successful payment.",
        "table": {
          "head": [
            "Mechanism",
            "Readers block writers?",
            "Main cost or risk"
          ],
          "rows": [
            [
              "Shared / exclusive locks",
              "Yes, writers wait for readers in lock-based reads",
              "Lock queues, deadlocks"
            ],
            [
              "MVCC snapshots",
              "No, versions coexist",
              "Old version cleanup, bloat from long transactions"
            ],
            [
              "Row locks",
              "Only same-row conflicts",
              "Hot row serialisation"
            ],
            [
              "Table locks",
              "Everyone waits",
              "Low concurrency, use rarely"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Locking rows in random order across code paths, inviting deadlocks.",
          "Leaving report transactions open for hours, pinning old versions.",
          "Showing deadlock errors to customers instead of retrying safely."
        ],
        "architect": "Design lock order, transaction length, and retry behaviour as part of the schema review. Concurrency bugs appear only under load, so load-test the busiest minute, not the average hour.",
        "quiz": [
          {
            "q": "MVCC's big promise is:",
            "options": [
              "No storage needed",
              "Readers and writers do not block each other, using row versions",
              "Deadlocks are impossible everywhere",
              "Queries need no indexes"
            ],
            "answer": 1,
            "why": "Snapshot versions let reads and writes coexist."
          },
          {
            "q": "A deadlock is:",
            "options": [
              "A slow disk",
              "A cycle of transactions each waiting for a lock the other holds",
              "A backup",
              "A cache miss"
            ],
            "answer": 1,
            "why": "The database aborts a victim; the app should retry it."
          },
          {
            "q": "Best deadlock prevention habit:",
            "options": [
              "Random lock order",
              "Lock rows in a consistent order and keep transactions short",
              "Longer transactions",
              "Disable constraints"
            ],
            "answer": 1,
            "why": "Consistent ordering breaks the cycle before it forms."
          }
        ]
      }
    ]
  }
];
