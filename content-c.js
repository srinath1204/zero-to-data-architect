window.CONTENT_C = [
  {
    "id": "m11",
    "num": 11,
    "title": "Governance and Security",
    "tagline": "Know your data, protect your data, prove who used it",
    "icon": "◈",
    "lessons": [
      {
        "id": "m11l1",
        "title": "Data Catalog, Metadata and Lineage",
        "mins": 8,
        "goal": "Explain what a data catalog is and why lineage saves hours during a bug or audit.",
        "tanglish": "Catalog na data oda address book; lineage na data enga irundhu vandhuchu nu full route map.",
        "body": [
          "A company can easily have 500 tables, 2,000 reports and 50 pipelines. Without a map, every new person asks the same questions: where is customer data, which table is correct, who owns it, and can I trust it?",
          "## Data catalog",
          "A data catalog is a searchable register of data assets. For each table or file it stores the name, owner, description, columns, sensitivity level, refresh time and who is allowed to use it. Think of it as a library index, not the books themselves.",
          "- Business metadata: what the data means, for example revenue means paid orders only, refunds removed",
          "- Technical metadata: table name, column type, partition key, row count, last updated time",
          "- Operational metadata: job name, run status, failed rows, average run time",
          "## Lineage",
          "Lineage is the family tree of data. It shows source system, then staging table, then clean table, then warehouse table, then dashboard. If a dashboard shows revenue 12 percent low, lineage lets you walk backwards step by step and find the first wrong step instead of checking everything.",
          "Example flow: payment app database -> raw_orders -> clean_orders -> fact_sales -> daily_revenue dashboard. If clean_orders dropped refunds wrongly, every later step is wrong, but the raw data is still safe for a re-run.",
          "Good rule: every important table must have an owner, a one-line purpose, a freshness promise such as updated every 1 hour, and a sensitivity tag such as public, internal, confidential or restricted."
        ],
        "example": "A hotel booking company finds occupancy on a dashboard is 0 for yesterday. Lineage shows the dashboard reads fact_bookings, which reads clean_bookings, which failed at 2 AM because a new status value arrived. The team fixes one mapping and re-runs from clean_bookings. Without lineage, they might have rebuilt the dashboard and still got 0.",
        "table": {
          "head": [
            "Thing",
            "Simple meaning",
            "Example"
          ],
          "rows": [
            [
              "Catalog",
              "Searchable list of data assets",
              "Table customer_dim, owner: data team"
            ],
            [
              "Metadata",
              "Data about data",
              "Column email, type text, restricted"
            ],
            [
              "Lineage",
              "Path data travelled",
              "App DB to warehouse to dashboard"
            ],
            [
              "Owner",
              "Person answerable for quality",
              "Finance owner for revenue table"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Creating tables with names like final_table_v2_new and no description, so nobody knows which one to trust.",
          "Treating the dashboard as the source of truth instead of tracing back to the raw source data."
        ],
        "architect": "An architect does not only design tables. The architect designs discoverability: naming standards, owners, tags and lineage, so a new engineer can find correct data in 10 minutes, not 2 days.",
        "quiz": [
          {
            "q": "What is lineage mainly used for?",
            "options": [
              "Making dashboards colourful",
              "Tracing data from source to report to find where it went wrong",
              "Compressing files",
              "Replacing backups"
            ],
            "answer": 1,
            "why": "Lineage shows the full path, so you can find the first wrong step."
          },
          {
            "q": "Which item belongs in a data catalog?",
            "options": [
              "Only passwords",
              "Owner, meaning, columns and sensitivity of a table",
              "Only chart colours",
              "Employee salary slips"
            ],
            "answer": 1,
            "why": "A catalog stores meaning, ownership, structure and sensitivity."
          },
          {
            "q": "A revenue dashboard drops 12 percent. Best first step?",
            "options": [
              "Delete the dashboard",
              "Change the chart type",
              "Walk lineage backwards to find the first wrong table or job",
              "Ask users to ignore it"
            ],
            "answer": 2,
            "why": "Tracing backwards finds the root cause fastest."
          }
        ]
      },
      {
        "id": "m11l2",
        "title": "Master Data and Data Quality Ownership",
        "mins": 9,
        "goal": "Understand master data, golden records, and who owns data quality.",
        "tanglish": "Master data na orey customer ku orey correct record; duplicate ellam clean panna dhaan report correct aagum.",
        "body": [
          "Master data is the core reference data used everywhere: customer, product, hotel, branch, employee. If the same customer exists 4 times with 4 spellings, sales, support and billing will each tell a different story.",
          "## Golden record",
          "Master Data Management, called MDM, matches duplicate records and creates one golden record: the best trusted version. Matching can use mobile number, email, tax id or a fuzzy name plus city match. A match score above 95 percent may auto-merge; 80 to 95 percent goes for human review.",
          "- Survivorship rule: if two records conflict, which value wins? Example: newest verified mobile wins over old mobile",
          "- Source priority: billing system wins for address, app profile wins for display name",
          "- Every merge keeps history, so it can be undone if it was wrong",
          "## Data quality dimensions",
          "Quality is measurable. Completeness: percent of rows with mobile filled. Accuracy: percent matching reality. Uniqueness: duplicate rate. Timeliness: data age in minutes. Validity: values inside allowed list, for example status in booked, cancelled, completed.",
          "Ownership matters more than tools. A data steward from the business owns meaning and rules, a data engineer owns pipelines and checks, and an architect owns standards. If nobody owns quality, bad data becomes every team problem and no team job.",
          "Set thresholds with alerts: if duplicate customer rate crosses 1 percent, or null mobile crosses 2 percent, stop the load or alert the owner before dashboards refresh."
        ],
        "example": "An e-commerce company has 10 lakh customer rows but only 8.2 lakh real customers. Marketing sends 3 offers to the same person, and repeat-customer rate looks low. After MDM merging using mobile plus email, customer count becomes 8.25 lakh and repeat rate rises from 18 percent to 26 percent without any real business change.",
        "table": {
          "head": [
            "Quality check",
            "Measure",
            "Healthy target"
          ],
          "rows": [
            [
              "Completeness",
              "Null mobile percent",
              "Below 2 percent"
            ],
            [
              "Uniqueness",
              "Duplicate customer percent",
              "Below 1 percent"
            ],
            [
              "Validity",
              "Invalid status values",
              "Zero in clean layer"
            ],
            [
              "Timeliness",
              "Minutes since last update",
              "Within promised SLA"
            ]
          ]
        },
        "code": "SELECT mobile, COUNT(*) AS copies\nFROM customer\nGROUP BY mobile\nHAVING COUNT(*) > 1\nORDER BY copies DESC;",
        "mistakes": [
          "Merging records only by name. Two different customers can share the same name in the same city.",
          "Blaming the dashboard team for bad numbers when the source data itself has duplicates and missing values."
        ],
        "architect": "Decide early which entities are master data and who the business owner is. Retrofitting MDM after 5 systems have copied bad customer data costs many times more than setting the rule at the start.",
        "quiz": [
          {
            "q": "What is a golden record?",
            "options": [
              "The oldest record",
              "One trusted merged record for an entity like a customer",
              "A backup file",
              "A gold-coloured dashboard"
            ],
            "answer": 1,
            "why": "It is the single best version after matching and merging duplicates."
          },
          {
            "q": "Who should own the business meaning of revenue?",
            "options": [
              "Only the server admin",
              "A business data steward or finance owner",
              "Nobody",
              "The chart library"
            ],
            "answer": 1,
            "why": "Business owners define meaning; engineers implement and check it."
          },
          {
            "q": "Duplicate rate is a measure of which quality dimension?",
            "options": [
              "Timeliness",
              "Uniqueness",
              "Encryption",
              "Compression"
            ],
            "answer": 1,
            "why": "Uniqueness measures how many duplicates exist."
          }
        ]
      },
      {
        "id": "m11l3",
        "title": "PII, Masking and Encryption",
        "mins": 9,
        "goal": "Identify personal data and protect it with masking and encryption in transit and at rest.",
        "tanglish": "PII na oru person ah identify panna mudiyura data; adha maraikanum, lock pannanum, ellarukum kaata koodadhu.",
        "body": [
          "PII means personally identifiable information: name plus mobile, email, address, Aadhaar or PAN type identifiers, bank account, exact location, health record. One field alone may be harmless; combined fields can identify a person.",
          "## Masking",
          "Masking hides part of a value for people who do not need the full value. Support staff may see mobile as 98******10 and email as cu***@example.com. Masking can be static, stored masked in a copy, or dynamic, shown masked based on the user role at query time.",
          "- Tokenisation: replace card number with a random token; real value stays in a secure vault",
          "- Hashing: one-way scramble, good for matching without revealing, for example hashed email for joins",
          "- Redaction: remove the field fully from logs and exports",
          "## Encryption in transit and at rest",
          "Encryption in transit protects data while moving: HTTPS and TLS between app, API and database. Encryption at rest protects stored data: disk, database and backup encryption with managed keys. Both are needed; one does not replace the other.",
          "Key management is the hard part. Keys must rotate, for example every 90 to 365 days based on policy, access to keys must be logged, and developers should never paste keys into code or chat.",
          "Also protect copies: test databases, CSV exports, screenshots and logs are common leak points. A production database can be perfectly encrypted while a plain CSV on a laptop leaks 1 lakh rows."
        ],
        "example": "A food delivery app lets support see order status and masked mobile, delivery partner sees mobile only during active delivery for 30 minutes, and analysts see hashed customer id with city level location only. Same data, three views, each with minimum needed detail.",
        "table": {
          "head": [
            "Method",
            "Use it when",
            "Example"
          ],
          "rows": [
            [
              "Masking",
              "Human needs partial value",
              "98******10"
            ],
            [
              "Tokenisation",
              "System needs reference, not real value",
              "Card replaced by token tok_8841"
            ],
            [
              "Hashing",
              "Match values without revealing them",
              "Hashed email join key"
            ],
            [
              "Encryption",
              "Protect stored or moving data",
              "TLS in transit, disk encryption at rest"
            ]
          ]
        },
        "code": "SELECT order_id,\n  CONCAT(LEFT(mobile, 2), '******', RIGHT(mobile, 2)) AS masked_mobile\nFROM orders;",
        "mistakes": [
          "Printing full mobile, email or OTP in application logs for debugging and leaving it there for months.",
          "Copying production personal data into a test environment without masking."
        ],
        "architect": "Classify data first, then apply protection by class. Restricted data gets masking, encryption, short retention and strict access; public data does not need the same cost and friction.",
        "quiz": [
          {
            "q": "Encryption in transit protects data when?",
            "options": [
              "Only in backups",
              "While moving over network, for example HTTPS",
              "Only on paper",
              "Never needed if at rest is on"
            ],
            "answer": 1,
            "why": "TLS protects data moving between systems."
          },
          {
            "q": "Support staff need to confirm a mobile but not see it fully. Best tool?",
            "options": [
              "Masking",
              "Full export",
              "Plain text log",
              "Sharing password"
            ],
            "answer": 0,
            "why": "Masking shows only enough to confirm identity."
          },
          {
            "q": "Which is a common leak point?",
            "options": [
              "Encrypted disk",
              "Unmasked CSV export on a laptop",
              "TLS connection",
              "Hashed join key"
            ],
            "answer": 1,
            "why": "Exports and copies often bypass database protections."
          }
        ]
      },
      {
        "id": "m11l4",
        "title": "Access Control, Audit and Compliance Basics",
        "mins": 9,
        "goal": "Apply RBAC and least privilege, keep audit trails, and know GDPR and DPDP basics.",
        "tanglish": "Yaarku evlo access thevaiyo avlo mattum kodu; yaar enna paathaanga nu record um vechuko.",
        "body": [
          "RBAC means role-based access control. Instead of giving permissions person by person, you create roles such as analyst, support, finance and admin, and assign people to roles. When a person changes team, you change one role, not 40 table grants.",
          "## Least privilege",
          "Least privilege means minimum access needed for the job, for minimum time. An analyst may read aggregated sales but not raw customer mobile. A support role may read one customer order but not export 10 lakh rows. Temporary admin access should expire, for example in 4 hours, with approval.",
          "- Read-only by default; write access only where truly needed\n- Separate duties: person who deploys code should not also approve their own production data change",
          "- Review access every quarter and remove access for people who left or changed role",
          "## Audit",
          "An audit log records who accessed or changed what, when, from where, and whether it succeeded. Keep audit logs tamper-resistant and retain them as policy requires, commonly 1 to 7 years depending on industry. Audit is how you answer an incident question with facts.",
          "## GDPR and DPDP basics",
          "GDPR is the European privacy law; DPDP is India Digital Personal Data Protection Act. Common ideas: collect data for a stated purpose, take consent where required, let people access and delete their data, protect it with security controls, report serious breaches quickly, and keep data only as long as needed.",
          "Architects build these into design: consent flag on customer record, delete or anonymise flow, retention job that removes data after, say, 3 years, and region choice so data stays where law requires."
        ],
        "example": "A bank analyst needs daily transaction totals by branch. The architect gives a view with branch, date and total amount only, no account numbers. The analyst job is done, risk is low, and audit logs still record every query run against the view.",
        "table": {
          "head": [
            "Role",
            "Can see",
            "Cannot see"
          ],
          "rows": [
            [
              "Analyst",
              "Aggregated sales by city",
              "Raw mobile and email"
            ],
            [
              "Support",
              "One customer order, masked mobile",
              "Bulk export of all customers"
            ],
            [
              "Finance",
              "Payment totals and refunds",
              "Health or location detail"
            ],
            [
              "Admin",
              "System settings with approval",
              "Silent unlogged data change"
            ]
          ]
        },
        "code": "GRANT SELECT ON daily_sales_summary TO analyst_role;\nREVOKE SELECT ON raw_customer FROM analyst_role;",
        "mistakes": [
          "Giving everyone admin access because it is faster today; it becomes a breach and audit failure tomorrow.",
          "Keeping ex-employee or old vendor access active because nobody reviewed it."
        ],
        "architect": "Design access as part of the architecture diagram, not as an afterthought. Every data store should list owner, roles allowed, sensitivity and retention before go-live.",
        "quiz": [
          {
            "q": "Least privilege means?",
            "options": [
              "Everyone gets admin",
              "Minimum access needed for the job",
              "No access for anyone",
              "Access only on weekends"
            ],
            "answer": 1,
            "why": "Give only what the job needs, for only as long as needed."
          },
          {
            "q": "An audit log should record?",
            "options": [
              "Only successful logins",
              "Who did what, when, and result",
              "Only chart colours",
              "Nothing, trust people"
            ],
            "answer": 1,
            "why": "Audit proves access and changes during incidents and reviews."
          },
          {
            "q": "A common GDPR and DPDP idea is?",
            "options": [
              "Collect everything forever",
              "Purpose-based collection, consent, deletion rights and security",
              "Sell personal data freely",
              "No breach reporting"
            ],
            "answer": 1,
            "why": "Both laws stress purpose, rights, protection and accountability."
          }
        ]
      }
    ]
  },
  {
    "id": "m12",
    "num": 12,
    "title": "Cloud Data Architecture",
    "tagline": "Design the full system on cloud without wasting money",
    "icon": "◎",
    "lessons": [
      {
        "id": "m12l1",
        "title": "Reference Architecture: The Layers",
        "mins": 9,
        "goal": "Draw and explain a standard cloud data architecture layer by layer.",
        "tanglish": "Data system na orey database illa; source la irundhu dashboard varaikum ovvoru layer kum oru velai iruku.",
        "body": [
          "A reference architecture is a proven standard shape you adapt, instead of inventing from zero every time. Most cloud data platforms have the same layers even if product names differ.",
          "## The layers",
          "- Source layer: app database, payment system, CRM, files, APIs, events from mobile app",
          "- Ingestion layer: batch jobs every hour or day, streaming for seconds-level events, APIs and file landing",
          "- Storage layer: raw zone keeps original data, clean zone fixes types and duplicates, curated zone has business-ready tables",
          "- Processing layer: SQL transforms, Spark jobs, data quality checks, scheduling and retries",
          "- Serving layer: warehouse for BI, API for app features, search index, cache for fast reads\n- Consumption layer: dashboards, reports, ML models, alerts, customer-facing features",
          "Around all layers sit cross-cutting concerns: security, catalog and lineage, monitoring, cost control and backup. Skipping these is how a neat diagram becomes a production incident.",
          "Data usually flows left to right, but feedback flows back: dashboard users report wrong numbers, quality checks block bad loads, and usage stats tell you which tables nobody reads and can be retired.",
          "Size example: a mid-size app with 5 lakh orders a day may ingest 2 GB raw data daily, store 3 years in cheap object storage, and serve dashboards from a warehouse that scales compute only during morning report hours."
        ],
        "example": "A restaurant token-booking app: sources are booking app, payment gateway and hotel owner app. Ingestion streams token events and loads payments hourly. Raw zone keeps every event, clean zone removes duplicate token scans, curated zone builds wait-time tables. Serving layer powers owner dashboard and customer wait estimate API.",
        "table": {
          "head": [
            "Layer",
            "Main job",
            "Failure if missing"
          ],
          "rows": [
            [
              "Ingestion",
              "Bring data in safely",
              "Data arrives late or duplicated"
            ],
            [
              "Raw storage",
              "Keep original copy",
              "Cannot re-run after a bug"
            ],
            [
              "Processing",
              "Clean and model",
              "Every report fixes data differently"
            ],
            [
              "Serving",
              "Fast answers",
              "Dashboards time out"
            ],
            [
              "Governance",
              "Access, catalog, audit",
              "Nobody trusts or finds data"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Connecting dashboards directly to the live app database, so heavy reports slow down customer bookings.",
          "Skipping the raw zone to save space, then having no original data to replay after a transform bug."
        ],
        "architect": "Start from the reference layers, then justify every addition or removal with volume, speed, cost and risk. A small app may merge layers; a bank may split them further. The reasoning matters more than the diagram style.",
        "quiz": [
          {
            "q": "Why keep a raw zone?",
            "options": [
              "For colourful charts",
              "To replay original data after bugs or rule changes",
              "To slow queries",
              "To avoid backups"
            ],
            "answer": 1,
            "why": "Raw original data lets you rebuild clean and curated layers."
          },
          {
            "q": "Dashboards should usually read from?",
            "options": [
              "Live transaction database directly",
              "Serving or warehouse layer built for analytics",
              "A laptop CSV",
              "Production logs only"
            ],
            "answer": 1,
            "why": "Analytics serving protects the live app and is faster for reports."
          },
          {
            "q": "Which is a cross-cutting concern?",
            "options": [
              "Security and monitoring across all layers",
              "Only chart colour",
              "Only table name",
              "Only office seating"
            ],
            "answer": 0,
            "why": "Security, catalog, monitoring and cost span every layer."
          }
        ]
      },
      {
        "id": "m12l2",
        "title": "AWS, Azure and GCP Service Mapping",
        "mins": 8,
        "goal": "Map the same data job to equivalent services on the three big clouds.",
        "tanglish": "Cloud peru maarum, aana velai adhey dhaan; service mapping therunja endha cloud layum design panna mudiyum.",
        "body": [
          "Clouds sell similar building blocks with different names. An architect thinks in capabilities first: object storage, warehouse, streaming, orchestration, catalog. Then maps to the chosen cloud.",
          "## How to read the mapping",
          "Object storage is the cheap lake foundation: S3 on AWS, Blob Storage with ADLS on Azure, Cloud Storage on GCP. Warehouse is the SQL analytics engine: Redshift, Synapse or Fabric, BigQuery. Streaming moves events in seconds: Kinesis, Event Hubs, Pub/Sub.",
          "- Managed Spark or big processing: EMR or Glue, Databricks or Synapse Spark, Dataproc or Dataflow",
          "- Orchestration, meaning scheduling pipelines: Step Functions or MWAA, Data Factory, Cloud Composer",
          "- Catalog and governance: Glue Catalog with Lake Formation, Purview, Dataplex",
          "- Relational database: RDS or Aurora, Azure SQL, Cloud SQL",
          "- NoSQL key-value: DynamoDB, Cosmos DB, Firestore or Bigtable",
          "Do not choose cloud by logo. Choose by team skill, existing contracts, data region needs, service limits and total cost for your workload pattern. A team strong in Microsoft tools may move faster on Azure even if another cloud is slightly cheaper on paper.",
          "Also plan exit cost: data stored in open formats like Parquet or Iceberg is easier to move than data locked in a proprietary format only one service can read."
        ],
        "example": "A company already uses Microsoft 365 and Azure SQL for its app. The architect chooses Azure Data Factory for ingestion, ADLS for raw storage, Synapse or Fabric for warehouse and Purview for catalog. Same reference layers as AWS design, but team skill and identity integration make delivery faster.",
        "table": {
          "head": [
            "Capability",
            "AWS",
            "Azure",
            "GCP"
          ],
          "rows": [
            [
              "Object storage",
              "S3",
              "ADLS / Blob",
              "Cloud Storage"
            ],
            [
              "Warehouse",
              "Redshift",
              "Synapse / Fabric",
              "BigQuery"
            ],
            [
              "Streaming",
              "Kinesis",
              "Event Hubs",
              "Pub/Sub"
            ],
            [
              "Orchestration",
              "Step Functions / MWAA",
              "Data Factory",
              "Cloud Composer"
            ],
            [
              "Catalog",
              "Glue / Lake Formation",
              "Purview",
              "Dataplex"
            ],
            [
              "Key-value NoSQL",
              "DynamoDB",
              "Cosmos DB",
              "Firestore / Bigtable"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Memorising service names without understanding the capability, so design breaks when cloud changes.",
          "Using five clouds at once for a small team and paying integration and skill cost everywhere."
        ],
        "architect": "Write the design in capability language first, then add cloud product names. Reviewers can then challenge the logic, not just the brand choice.",
        "quiz": [
          {
            "q": "S3, ADLS and Cloud Storage are all what capability?",
            "options": [
              "Streaming",
              "Object storage for data lake",
              "Dashboard tool",
              "Password manager"
            ],
            "answer": 1,
            "why": "All three are object storage foundations."
          },
          {
            "q": "BigQuery equivalent on AWS is closest to?",
            "options": [
              "Redshift",
              "Route 53",
              "IAM",
              "CloudFront"
            ],
            "answer": 0,
            "why": "Both are cloud data warehouses for SQL analytics."
          },
          {
            "q": "Best reason to pick a cloud?",
            "options": [
              "Logo colour",
              "Team skill, region, cost and workload fit",
              "Random choice",
              "Most services count"
            ],
            "answer": 1,
            "why": "Fit for team and workload beats brand preference."
          }
        ]
      },
      {
        "id": "m12l3",
        "title": "Cost Thinking: Storage, Compute and Egress",
        "mins": 9,
        "goal": "Estimate cloud data cost and avoid the three common bill surprises.",
        "tanglish": "Storage cheap, compute dhaan bill perusaakkum; data veliya edutha egress um charge aagum, careful.",
        "body": [
          "Cloud data bills have three main parts. Storage: how much data you keep and in which tier. Compute: how much processing power runs and for how long. Egress: data leaving the cloud or region to internet or another cloud.",
          "## Storage is usually cheap",
          "Object storage often costs roughly a few cents per GB per month for standard tier, and archive tiers are far cheaper but slower to restore. Keeping 10 TB raw history may cost less than one engineer day. Deleting raw data to save small storage money is usually a bad trade.",
          "## Compute is the big lever",
          "- Warehouse that runs 24 hours when reports run only 4 hours wastes about 83 percent of compute",
          "- A full table scan of 5 TB for a dashboard that needs 7 days of data wastes money every refresh",
          "- Partition by date and cluster by common filter columns so queries read only needed files\n- Auto-suspend, right-size clusters, and separate heavy jobs from dashboard compute",
          "## Egress surprises",
          "Moving data out can cost more than storing it. Downloading 2 TB for a one-time analysis, or serving reports from another region, adds egress and latency. Keep compute near data, aggregate before exporting, and check cross-region replication cost.",
          "Architect habit: every design states expected GB per day, retention years, query pattern, peak compute hours and monthly estimate range. Tag resources by team and project so the bill can be explained, and set budget alerts at 50, 80 and 100 percent."
        ],
        "example": "A dashboard scans a 4 TB orders table every 15 minutes, 96 times a day. After partitioning by date and filtering last 30 days, each scan reads about 120 GB instead. Same dashboard, roughly 30 times less data scanned, and the warehouse bill drops sharply without changing the chart.",
        "table": {
          "head": [
            "Cost part",
            "Driven by",
            "Control"
          ],
          "rows": [
            [
              "Storage",
              "GB kept and tier",
              "Lifecycle to archive, keep raw compressed"
            ],
            [
              "Compute",
              "Cluster size and run hours",
              "Auto-suspend, partition, right-size"
            ],
            [
              "Egress",
              "Data leaving cloud or region",
              "Aggregate first, keep compute near data"
            ],
            [
              "Requests",
              "API and query count",
              "Cache hot results, batch small files"
            ]
          ]
        },
        "code": "SELECT city, COUNT(*) AS orders\nFROM fact_orders\nWHERE order_date >= CURRENT_DATE - INTERVAL '30' DAY\nGROUP BY city;",
        "mistakes": [
          "Leaving a large warehouse cluster running all night and weekend for a morning-only report.",
          "Exporting full raw tables to another tool daily when a small aggregated file would do."
        ],
        "architect": "Cost is an architecture quality, like speed and security. Present options with monthly ranges: small now, growth case, and what triggers the next cost step.",
        "quiz": [
          {
            "q": "Which usually dominates a data platform bill?",
            "options": [
              "Storage of raw files",
              "Compute run hours and scanned data",
              "Table names",
              "Dashboard colours"
            ],
            "answer": 1,
            "why": "Compute and scans usually cost far more than object storage."
          },
          {
            "q": "Egress means?",
            "options": [
              "Data entering cloud",
              "Data leaving cloud or region, often charged",
              "Data compression",
              "Data backup"
            ],
            "answer": 1,
            "why": "Outbound data transfer is commonly billed."
          },
          {
            "q": "Partitioning by date helps because?",
            "options": [
              "Queries read only needed date files",
              "It deletes data",
              "It adds users",
              "It changes chart type"
            ],
            "answer": 0,
            "why": "Less data scanned means faster and cheaper queries."
          }
        ]
      },
      {
        "id": "m12l4",
        "title": "Choosing the Right Store: Decision Table",
        "mins": 10,
        "goal": "Pick between relational, document, key-value, warehouse, search and cache using access pattern.",
        "tanglish": "Database choose panna munnaadi, data epdi read panna porom nu kelunga; adhu dhaan correct answer tharum.",
        "body": [
          "There is no best database. There is a best fit for an access pattern: how data is written, read, joined, searched and scaled. Start from questions the system must answer, not from a favourite product.",
          "## Ask five questions",
          "- Is data highly relational with transactions, like money movement? Start relational",
          "- Is each item a self-contained document with varying fields? Consider document store",
          "- Is lookup always by one key at huge scale, like session or token status? Key-value fits",
          "- Are questions analytical across millions of rows and many joins? Warehouse fits",
          "- Is it free-text search with ranking and filters? Search engine fits; is it repeated hot read in milliseconds? Cache fits",
          "Many real systems use polyglot persistence: relational as source of truth, warehouse for analytics, search index for discovery, cache for hot reads. Each copy has a clear job and a sync method; copies without a job become inconsistency.",
          "Worked choice: a token-booking app needs booking transaction with no double-seat, live token status by token id in under 50 ms, hotel search by area and cuisine, and owner reports by day. One store cannot do all four best.",
          "Decision: relational database for bookings and payments truth, key-value or cache for live token status, search index for hotel discovery, warehouse for reports. Events sync changes between them, and relational remains the final truth if copies disagree."
        ],
        "example": "Worked choice continued: peak load is 2,000 token status checks per second during lunch, but only 300 bookings per minute. Cache absorbs status checks, relational handles the smaller but critical booking writes, and warehouse receives events for wait-time analysis without slowing lunch traffic.",
        "table": {
          "head": [
            "Need",
            "Best first choice",
            "Why"
          ],
          "rows": [
            [
              "Money transaction, joins, integrity",
              "Relational DB",
              "ACID and constraints"
            ],
            [
              "Flexible document per item",
              "Document DB",
              "Varying fields in one record"
            ],
            [
              "Huge scale lookup by key",
              "Key-value DB",
              "Predictable fast key access"
            ],
            [
              "Analytics over history",
              "Warehouse",
              "Columnar scans and aggregation"
            ],
            [
              "Text search and ranking",
              "Search engine",
              "Inverted index and relevance"
            ],
            [
              "Hot repeated reads",
              "Cache",
              "Memory speed, short TTL"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Putting analytics reports and live transactions on one small database until both become slow.",
          "Choosing NoSQL only because it sounds modern, then rebuilding joins and transactions badly in app code."
        ],
        "architect": "Write the access patterns with numbers: reads per second, write per second, latency target, data size and consistency need. The store choice should fall out of those numbers in review.",
        "quiz": [
          {
            "q": "Bank money transfer with strict integrity fits best first in?",
            "options": [
              "Cache only",
              "Relational database",
              "Search engine",
              "Spreadsheet"
            ],
            "answer": 1,
            "why": "ACID transactions and constraints protect money movement."
          },
          {
            "q": "Live token status checked 2,000 times per second by token id fits?",
            "options": [
              "Warehouse",
              "Key-value store or cache",
              "Archive storage",
              "Email"
            ],
            "answer": 1,
            "why": "Key lookup at scale with low latency is their strength."
          },
          {
            "q": "Polyglot persistence means?",
            "options": [
              "One database for everything",
              "Different stores for different jobs in one system",
              "Many passwords",
              "No database"
            ],
            "answer": 1,
            "why": "Each store handles the access pattern it fits best."
          }
        ]
      }
    ]
  },
  {
    "id": "m13",
    "num": 13,
    "title": "Business Perspective",
    "tagline": "Connect every table and pipeline to money, risk and customer trust",
    "icon": "◇",
    "lessons": [
      {
        "id": "m13l1",
        "title": "How Data Creates Value, Cost of Bad Data",
        "mins": 8,
        "goal": "Explain data value in business language and estimate the cost of bad data.",
        "tanglish": "Data correct irundha decision correct; data thappu na money, time, customer trust ellame loss.",
        "body": [
          "Business leaders do not buy tables. They buy outcomes: more revenue, lower cost, less risk, faster decisions and happier customers. An architect must translate technical design into those outcomes.",
          "## Four value paths",
          "- Revenue: better recommendation, pricing, churn prevention, faster checkout",
          "- Cost: automation, fewer manual reports, less rework, cheaper cloud usage",
          "- Risk: fraud detection, compliance proof, fewer wrong payments",
          "- Speed: decision in 1 hour instead of waiting 3 days for a manual report",
          "Bad data has a real cost. Duplicate customers waste marketing spend. Wrong stock data causes cancelled orders. Late data means a fraud alert arrives after money left. A common industry warning is that poor data quality costs organisations a large share of revenue every year; even 1 percent of a 100 crore revenue business is 1 crore.",
          "Make cost concrete for your case: 2 percent duplicate marketing messages on 10 lakh messages at 0.20 rupee each is 4,000 rupees per campaign, plus customer annoyance. Wrong address on 1 percent of 50,000 deliveries at 80 rupees re-delivery cost is 40,000 rupees.",
          "Value also needs trust. If leaders do not trust a dashboard, they export to spreadsheets and make private versions. Then meetings argue about numbers instead of deciding actions.",
          "Architect habit: for each major dataset, state business owner, decision it supports, freshness needed, quality threshold and cost if wrong. That one paragraph aligns engineering and business."
        ],
        "example": "A retail chain finds stock data is updated only once a day. Online store shows item available, customer orders, store has zero stock, order cancels. Fixing stock sync to every 15 minutes cuts cancellations from 3.1 percent to 0.7 percent and saves refund handling and lost repeat customers.",
        "table": {
          "head": [
            "Data problem",
            "Business cost",
            "Fix value"
          ],
          "rows": [
            [
              "Duplicate customer",
              "Wasted marketing, wrong repeat rate",
              "MDM and matching rules"
            ],
            [
              "Late fraud data",
              "Money lost before alert",
              "Streaming checks in seconds"
            ],
            [
              "Wrong stock",
              "Cancelled orders and refunds",
              "Frequent stock sync"
            ],
            [
              "Untrusted dashboard",
              "Spreadsheet versions, slow decisions",
              "Catalog, owner, quality checks"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Presenting only technical benefits like new tool name, with no revenue, cost or risk impact.",
          "Calling data quality a dashboard problem when source capture itself is wrong."
        ],
        "architect": "Prioritise data work by business impact divided by effort. A small fix to a payment or stock feed often beats a large platform rebuild with unclear payoff.",
        "quiz": [
          {
            "q": "Business leaders mainly care about data because it affects?",
            "options": [
              "Table count",
              "Revenue, cost, risk and decision speed",
              "File names",
              "Server colour"
            ],
            "answer": 1,
            "why": "Outcomes are the language of business value."
          },
          {
            "q": "Duplicate customers most directly waste?",
            "options": [
              "Marketing spend and distort repeat rate",
              "Office chairs",
              "Keyboard life",
              "Chart size"
            ],
            "answer": 0,
            "why": "Duplicates cause extra messages and wrong customer metrics."
          },
          {
            "q": "If leaders do not trust a dashboard, they often?",
            "options": [
              "Use it more",
              "Make private spreadsheet versions",
              "Delete data",
              "Stop meetings"
            ],
            "answer": 1,
            "why": "Low trust creates shadow reporting and arguments."
          }
        ]
      },
      {
        "id": "m13l2",
        "title": "Traced Example: Banking Transaction",
        "mins": 10,
        "goal": "Trace one bank transfer through app, core banking, fraud, warehouse and reporting layers.",
        "tanglish": "Oru bank transfer pinnaadi evlo system velai seiyudhu nu step by step paakalaam.",
        "body": [
          "A customer sends 5,000 rupees to another account at 10:02 AM. The screen shows success in 2 seconds, but many systems worked behind that simple message.",
          "## Step by step trace",
          "- App layer: customer logs in with MFA, enters amount and beneficiary, app sends request with idempotency key so double tap does not double pay",
          "- API and validation: check account status, balance, daily limit, beneficiary validity and sanctions or blocked list",
          "- Core banking transaction: debit sender 5,000, credit receiver 5,000, write ledger entries atomically; either both happen or neither",
          "- Fraud and risk: streaming checks look at device, location, amount pattern and velocity, for example 20 transfers in 5 minutes triggers review",
          "- Notification: SMS, email and app push confirm debit; notification failure must not roll back money movement\n- Data platform: transaction event lands in raw zone, cleans into fact_transactions, updates daily balance and branch totals in warehouse",
          "- Reporting and compliance: regulator reports, suspicious transaction monitoring, finance reconciliation compares core ledger total with warehouse total every night",
          "Numbers matter: a mid-size bank may process 20 lakh transactions a day, peak 2,000 per second, and must keep records for years. Consistency is non-negotiable for ledger; analytics can be minutes behind without harming the customer.",
          "Failure thinking: if warehouse load fails, money is still correct in core banking. If core transaction fails halfway, atomicity prevents money disappearing. Architect separates money truth from reporting copies."
        ],
        "example": "Reconciliation finds warehouse total is 5,000 rupees less than core ledger for one day. Lineage shows one late transaction arrived after the daily cut-off and loaded next day. No money is lost; reporting cut-off rule is documented and the finance team stops investigating a false alarm.",
        "table": {
          "head": [
            "Layer",
            "Job in this transfer",
            "Consistency need"
          ],
          "rows": [
            [
              "App and API",
              "Login, input, idempotency key",
              "Strong validation"
            ],
            [
              "Core banking",
              "Debit and credit ledger",
              "Atomic, strongest"
            ],
            [
              "Fraud streaming",
              "Risk score in seconds",
              "Fast, can review later"
            ],
            [
              "Warehouse",
              "History and reports",
              "Minutes delay acceptable"
            ],
            [
              "Compliance",
              "Monitoring and regulator reports",
              "Complete and auditable"
            ]
          ]
        },
        "code": "BEGIN;\nUPDATE account SET balance = balance - 5000 WHERE account_id = 101;\nUPDATE account SET balance = balance + 5000 WHERE account_id = 202;\nCOMMIT;",
        "mistakes": [
          "Updating balance without ledger entries, so later nobody can prove why balance changed.",
          "Letting a notification or dashboard failure roll back a completed money transfer."
        ],
        "architect": "Classify each step by consistency and latency need. Money movement needs atomic truth; dashboards need completeness and explainable cut-offs. Mixing those needs creates either risk or unnecessary cost.",
        "quiz": [
          {
            "q": "Why use an idempotency key in payment request?",
            "options": [
              "To make screen colourful",
              "Double tap or retry does not double pay",
              "To hide amount",
              "To skip login"
            ],
            "answer": 1,
            "why": "The key lets the system recognise a repeated request."
          },
          {
            "q": "Which layer is money truth?",
            "options": [
              "Dashboard",
              "Core banking ledger",
              "SMS notification",
              "Marketing report"
            ],
            "answer": 1,
            "why": "Ledger entries prove debit and credit."
          },
          {
            "q": "Warehouse being 10 minutes behind a transfer is usually?",
            "options": [
              "Money lost",
              "Acceptable for reporting if core is correct",
              "Fraud proof",
              "Login failure"
            ],
            "answer": 1,
            "why": "Analytics delay does not change ledger truth."
          }
        ]
      },
      {
        "id": "m13l3",
        "title": "Traced Examples: E-commerce Order and Restaurant Token App",
        "mins": 11,
        "goal": "Trace an online order and a restaurant token booking through every architecture layer.",
        "tanglish": "Order aanaalum token book aanaalum, pinnaadi same layers dhaan; business rule dhaan maarum.",
        "body": [
          "## E-commerce order trace",
          "A customer orders shoes for 1,999 rupees. App checks price and stock, payment gateway confirms payment, order service creates order with status paid, inventory reserves one pair, warehouse system picks and packs, delivery partner receives address, and events update customer tracking.",
          "- Source systems: storefront, payment gateway, inventory, warehouse, delivery partner\n- Streaming events: order placed, payment success, packed, shipped, delivered, returned",
          "- Warehouse: fact_orders and fact_payments join for revenue, refund rate, delivery time and repeat customer analysis\n- Business risk: overselling stock, double payment, wrong address, refund not matching payment",
          "## Restaurant token-booking trace",
          "A customer books a token for 4 people at a hotel from office. The app shows hotel list from anywhere, but live waiting count and now-serving token appear only within 500 metres of that hotel. Token is created in relational database with one active token per customer per hotel rule.",
          "- Live layer: token status and queue position served from cache or key-value store, updated by events when a table frees\n- Owner layer: hotel owner confirms walk-ins, kitchen delay note and table release; bill settlement frees table and auto-calls next token with table number",
          "- Payment layer: itemised bill QR carries amount plus token and table reference; owner confirms credit until a payment gateway webhook confirms automatically",
          "- Analytics layer: wait time by hour, no-show rate, table turn time and peak crowd feed warehouse for owner reports\n- Miss rule: called customer gets 5 minutes; miss moves token behind next two parties and reactivates only within 500 metres; second miss cancels fully",
          "Same layers, different rules: e-commerce optimises stock and delivery promise; token app optimises fair queue, location privacy and table turn speed. Architect reuses platform patterns but encodes business rules exactly."
        ],
        "example": "Lunch peak: 180 tokens booked between 12 and 2 PM at one hotel, average wait 18 minutes, no-show rate 9 percent. Warehouse report shows Friday wait crosses 30 minutes, so hotel owner adds one staff member for billing on Fridays and table turn time improves by 4 minutes.",
        "table": {
          "head": [
            "Concern",
            "E-commerce order",
            "Restaurant token app"
          ],
          "rows": [
            [
              "Truth store",
              "Order and payment DB",
              "Booking and token DB"
            ],
            [
              "Live fast read",
              "Order tracking status",
              "Queue position and now serving"
            ],
            [
              "Key risk",
              "Oversell and double payment",
              "Double token and unfair queue jump"
            ],
            [
              "Analytics",
              "Revenue, refunds, delivery time",
              "Wait time, no-show, table turn"
            ]
          ]
        },
        "code": "SELECT hotel_id, AVG(wait_minutes) AS avg_wait, COUNT(*) AS tokens\nFROM fact_token_booking\nWHERE booking_date = CURRENT_DATE\nGROUP BY hotel_id;",
        "mistakes": [
          "Showing live queue detail to everyone everywhere when the business rule allows it only near the hotel.",
          "Treating payment QR display as payment confirmation without gateway webhook or owner confirmation."
        ],
        "architect": "Trace one real journey end to end before drawing boxes. The journey exposes rules like 500 metre visibility, 5 minute grace and one active token that a generic diagram would miss.",
        "quiz": [
          {
            "q": "In token app, live waiting detail is shown when?",
            "options": [
              "Anywhere in the world",
              "Only within 500 metres of that hotel",
              "Only after payment",
              "Never"
            ],
            "answer": 1,
            "why": "That is the stated business rule for live details."
          },
          {
            "q": "E-commerce overselling is prevented mainly by?",
            "options": [
              "Inventory reservation during order flow",
              "Bigger dashboard",
              "More marketing",
              "Deleting returns"
            ],
            "answer": 0,
            "why": "Reserving stock stops selling the same item twice."
          },
          {
            "q": "A payment QR shown on screen proves?",
            "options": [
              "Money received automatically",
              "Only that payment can be attempted; confirmation needs webhook or owner check",
              "Table is free",
              "Token is cancelled"
            ],
            "answer": 1,
            "why": "Display is not settlement confirmation."
          }
        ]
      },
      {
        "id": "m13l4",
        "title": "Traced Example: Healthcare Record",
        "mins": 10,
        "goal": "Trace a patient record with privacy, consent, audit and reporting needs.",
        "tanglish": "Health data romba sensitive; correct person ku mattum, correct reason ku mattum access irukanum.",
        "body": [
          "A patient visits a clinic, doctor records diagnosis and prescription, lab adds test results, pharmacy dispenses medicine, insurer processes claim, and follow-up reminder is sent. Each step creates sensitive data.",
          "## Step by step trace",
          "- Registration: patient identity, contact, consent for treatment and communication; duplicate patient check using mobile plus date of birth with human review",
          "- Clinical record: doctor notes, diagnosis codes, allergies and prescription stored in EHR system with role access for treating team",
          "- Lab and imaging: results flow by API or HL7 and FHIR style messages, matched to correct patient and visit id\n- Pharmacy and billing: medicine issued, bill generated, insurance claim submitted with only needed clinical codes",
          "- Data platform: de-identified extracts for quality reports, for example diabetes control rate by clinic, without patient names",
          "- Audit and retention: every record view logged, records retained for required years, patient can request access or correction as law allows",
          "Privacy is stricter here. A receptionist needs appointment and contact, not full diagnosis history. An analyst needs counts and outcomes, not patient identity. Break-glass emergency access may exist, but it must alert and be reviewed.",
          "Data quality is safety: wrong allergy record or merged wrong patient can harm treatment. Matching rules are conservative, and uncertain matches go to human review instead of auto-merge.",
          "Numbers: a hospital group with 10 lakh patient records, 50,000 visits a month and lab results arriving in minutes needs fast clinical access, but research extracts can run nightly after de-identification checks."
        ],
        "example": "A clinic wants to reduce missed follow-ups for diabetes patients. Architect designs a consent-based reminder list with patient id, mobile and due date only, no diagnosis in SMS text. Follow-up completion rises from 54 percent to 71 percent while message content stays private if phone is shared.",
        "table": {
          "head": [
            "Role",
            "Needs",
            "Must not get by default"
          ],
          "rows": [
            [
              "Receptionist",
              "Appointment and contact",
              "Full diagnosis history"
            ],
            [
              "Doctor",
              "Treating patient record",
              "All patients bulk export"
            ],
            [
              "Analyst",
              "De-identified outcome counts",
              "Patient name and mobile"
            ],
            [
              "Insurer",
              "Claim codes and bill",
              "Unrelated clinical notes"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Sending diagnosis detail in plain SMS or email where family members may see the phone.",
          "Auto-merging patient records on weak name match and mixing two people medical history."
        ],
        "architect": "In healthcare, privacy and safety outrank convenience. Design minimum necessary access, strong audit, conservative identity matching and de-identified analytics from day one.",
        "quiz": [
          {
            "q": "Analyst studying diabetes outcomes should usually receive?",
            "options": [
              "Patient names and mobiles",
              "De-identified aggregated data",
              "Full doctor notes",
              "Passwords"
            ],
            "answer": 1,
            "why": "Outcome analysis rarely needs identity."
          },
          {
            "q": "Break-glass emergency access must be?",
            "options": [
              "Silent and unlimited",
              "Logged, alerted and reviewed",
              "Shared by WhatsApp",
              "Never audited"
            ],
            "answer": 1,
            "why": "Emergency access is allowed with strong accountability."
          },
          {
            "q": "Why is patient matching conservative?",
            "options": [
              "Wrong merge can harm treatment safety",
              "To slow registration only",
              "To increase storage",
              "No reason"
            ],
            "answer": 0,
            "why": "Mixed medical history is a safety risk."
          }
        ]
      }
    ]
  },
  {
    "id": "m14",
    "num": 14,
    "title": "Roles and Career",
    "tagline": "Know who does what, and build architect thinking step by step",
    "icon": "⬢",
    "lessons": [
      {
        "id": "m14l1",
        "title": "DBA vs Data Engineer vs Architect vs Analyst and Scientist",
        "mins": 9,
        "goal": "Compare data roles by responsibility, daily work and tools.",
        "tanglish": "Ellarum data dhaan paapaanga, aana ovvoruthar velaiyum vera; role purunja career plan easy.",
        "body": [
          "Data titles vary by company, but core responsibilities are stable. Confusing roles causes wrong hiring and wrong career preparation.",
          "## Role by role",
          "- DBA, database administrator: keeps databases healthy, backup and restore, patching, performance tuning, access and availability. Daily work: slow query, disk full alert, restore test",
          "- Data engineer: builds pipelines that move and transform data reliably. Daily work: ingestion job, data quality check, scheduling, fixing failed load",
          "- Data architect: designs overall data system, standards, store choices, integration, governance and cost. Daily work: design review, tradeoff decision, roadmap, risk check",
          "- Data analyst: answers business questions with SQL and dashboards. Daily work: metric definition, report, insight presentation",
          "- Data scientist: builds statistical and ML models to predict or classify. Daily work: feature design, model training, experiment analysis",
          "Overlap is normal in small teams. One person may do engineer plus analyst work. In large banks, roles are separate with formal handoffs and approvals.",
          "Architect is usually a senior role built on engineering or DBA depth plus business and communication skill. You do not need the title to start thinking like an architect: ask why, what scale, what risk, what cost, what alternative.",
          "Tools follow role: DBA lives in database consoles and monitoring, engineer in SQL, Python, Spark and orchestration, architect in diagrams, standards and review documents, analyst in SQL and BI, scientist in Python notebooks and ML platforms."
        ],
        "example": "A dashboard is slow every Monday. Analyst reports the symptom, data engineer finds a pipeline loading full history daily, DBA tunes warehouse workload, architect changes design to incremental load with partition and sets a standard for all pipelines. One problem, four role contributions.",
        "table": {
          "head": [
            "Role",
            "Main responsibility",
            "Typical tools"
          ],
          "rows": [
            [
              "DBA",
              "Database health, backup, tuning",
              "DB console, monitoring, backup tools"
            ],
            [
              "Data Engineer",
              "Pipelines and transformations",
              "SQL, Python, Spark, Airflow type tools"
            ],
            [
              "Data Architect",
              "System design and standards",
              "Diagrams, cloud services, governance"
            ],
            [
              "Analyst",
              "Business questions and dashboards",
              "SQL, BI tools, spreadsheets"
            ],
            [
              "Data Scientist",
              "Models and experiments",
              "Python, notebooks, ML platform"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Thinking architect means only drawing boxes without understanding pipelines, databases and cost deeply.",
          "Preparing for analyst interviews with only ML theory and weak SQL."
        ],
        "architect": "Respect each role boundary and design handoffs clearly. Architecture fails when nobody owns operations, quality or business meaning after the diagram is approved.",
        "quiz": [
          {
            "q": "Who mainly builds ingestion and transformation pipelines?",
            "options": [
              "Data engineer",
              "Receptionist",
              "Graphic designer",
              "Sales caller"
            ],
            "answer": 0,
            "why": "Pipeline building is core data engineering."
          },
          {
            "q": "Architect daily value is mainly?",
            "options": [
              "Only writing every query",
              "Design decisions, standards, tradeoffs and risk",
              "Only fixing laptops",
              "Only making charts"
            ],
            "answer": 1,
            "why": "Architects shape the system and decisions across teams."
          },
          {
            "q": "Backup restore testing is closest to which role?",
            "options": [
              "DBA",
              "Data scientist",
              "Analyst",
              "Product marketer"
            ],
            "answer": 0,
            "why": "DBA owns database health and recovery readiness."
          }
        ]
      },
      {
        "id": "m14l2",
        "title": "Handoffs Between Roles",
        "mins": 8,
        "goal": "Make clean handoffs with contracts, definitions, SLAs and acceptance checks.",
        "tanglish": "Velai kai maarum podhu clear a sollanum; illana ovvoru team um vera artham eduthupaanga.",
        "body": [
          "Most data failures happen at handoff points, not inside one team. Source team changes a column, pipeline breaks. Business changes revenue definition, dashboard looks wrong. Analyst builds report on raw table, numbers differ from finance.",
          "## Good handoff artefacts",
          "- Data contract: schema, meaning, freshness, quality rules and change notice period between producer and consumer",
          "- Metric definition: formula, filters, owner and example calculation for revenue, active customer, wait time",
          "- SLA: data ready by 7 AM, 99 percent of days, alert if late by 30 minutes",
          "- Runbook: what to check when job fails, who to call, how to re-run safely",
          "- Acceptance check: row count, total amount reconciliation and sample records signed off before go-live",
          "Example handoff: app team to data engineer. Contract says orders table has order_id unique, status values listed, created_at in UTC, new columns announced 2 weeks early, breaking changes need new version.",
          "Example handoff: data engineer to analyst. Curated table fact_orders documented in catalog, grain is one row per order item, refunds negative rows, refreshed hourly, quality checks passed flag available.",
          "Architect designs these handoffs as part of system. Meetings help, but written contracts survive team changes and memory loss."
        ],
        "example": "Finance and growth team argue because revenue differs by 4 percent. Metric definition review shows finance removes refunds and tax, growth includes gross order value. Architect creates two named metrics, net_revenue and gross_order_value, each with owner and formula. Argument ends because names now carry meaning.",
        "table": {
          "head": [
            "Handoff",
            "Must include",
            "Risk if missing"
          ],
          "rows": [
            [
              "Source to engineer",
              "Schema, meaning, change notice",
              "Pipeline breaks silently"
            ],
            [
              "Engineer to analyst",
              "Grain, refresh, quality status",
              "Wrong joins and double count"
            ],
            [
              "Analyst to business",
              "Metric formula and caveats",
              "Wrong decision from right chart"
            ],
            [
              "Team to operations",
              "Runbook and alert owner",
              "Night failure waits till morning"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Handing over a table name only, without grain, refresh time or meaning of status values.",
          "Changing a metric formula silently and letting users discover difference in a meeting."
        ],
        "architect": "Treat contracts and definitions as architecture components. A technically perfect pipeline with unclear meaning still produces untrusted data.",
        "quiz": [
          {
            "q": "A data contract mainly defines?",
            "options": [
              "Office holiday",
              "Schema, meaning, freshness, quality and change rules",
              "Chart colour",
              "Laptop brand"
            ],
            "answer": 1,
            "why": "Contracts prevent producer-consumer surprises."
          },
          {
            "q": "Grain of a table means?",
            "options": [
              "One row represents what, for example one order item",
              "Table colour",
              "Server size",
              "User count"
            ],
            "answer": 0,
            "why": "Grain prevents double counting and wrong joins."
          },
          {
            "q": "Two teams revenue differs. First check?",
            "options": [
              "Metric definitions and filters",
              "Monitor brightness",
              "Keyboard",
              "Meeting room"
            ],
            "answer": 0,
            "why": "Different formulas often explain different totals."
          }
        ]
      },
      {
        "id": "m14l3",
        "title": "Skills Matrix for Data Architect Path",
        "mins": 9,
        "goal": "Self-assess skills across data, cloud, business and communication, and find gaps.",
        "tanglish": "Enna theriyum, enna theriyaadhu nu honest a mark pannunga; adhu dhaan learning plan oda start.",
        "body": [
          "Use a simple scale: 0 no idea, 1 can explain basics, 2 can do with guidance, 3 can do independently, 4 can teach and review others. Architect readiness is breadth with depth in a few areas.",
          "## Skill groups",
          "- Data core: SQL, data modelling, warehouse design, ETL and ELT, streaming basics, data quality",
          "- Platform: one cloud deeply, object storage, warehouse, orchestration, IaC basics, monitoring, cost control",
          "- Engineering: Python, Git, testing, CI CD basics, API and event design",
          "- Governance and security: catalog, lineage, PII, RBAC, encryption, retention, compliance basics",
          "- Business: domain knowledge, metric thinking, stakeholder communication, tradeoff presentation, estimation",
          "Beginner target in 3 months: SQL level 3, modelling level 2, one cloud level 2, Python level 2, governance level 1 to 2. Architect thinking grows by reviewing designs and explaining tradeoffs, not only by collecting certificates.",
          "Build proof: small projects with README, diagram, cost estimate and lessons learned. A token-booking data model, an e-commerce warehouse and a streaming pipeline demo show more than a list of course names.",
          "Review matrix every month. Pick one gap, build one small thing, write what you learned. Steady weekly progress beats random tool hopping."
        ],
        "example": "Self-score: SQL 3, Python 2, modelling 2, AWS 1, streaming 1, governance 1, communication 2. Next 6 weeks plan: build cloud ingestion project to raise AWS to 2, add catalog and masking to raise governance, and present design in 10 minutes to practise communication.",
        "table": {
          "head": [
            "Skill",
            "Beginner target",
            "Proof project"
          ],
          "rows": [
            [
              "SQL and modelling",
              "Level 3 and 2",
              "E-commerce schema with queries"
            ],
            [
              "Cloud platform",
              "Level 2 in one cloud",
              "Lake plus warehouse pipeline"
            ],
            [
              "Streaming",
              "Level 1 to 2",
              "Token status event demo"
            ],
            [
              "Governance",
              "Level 2",
              "Catalog, masking, RBAC design"
            ],
            [
              "Communication",
              "Level 2 to 3",
              "Design doc with tradeoffs"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Learning five clouds shallowly instead of one cloud deeply with transferable concepts.",
          "Only watching videos without building, breaking and fixing a real small system."
        ],
        "architect": "Architect skill is judgement under constraints. Practice by writing options, pros, cons, cost and recommendation for every project decision.",
        "quiz": [
          {
            "q": "Best beginner cloud strategy?",
            "options": [
              "Five clouds shallow",
              "One cloud deeply, concepts transfer later",
              "No cloud at all",
              "Only certificates"
            ],
            "answer": 1,
            "why": "Depth in one cloud builds real design judgement."
          },
          {
            "q": "Strong proof of skill is?",
            "options": [
              "Course list only",
              "Project with diagram, code, cost and lessons",
              "Tool logos",
              "Long resume words"
            ],
            "answer": 1,
            "why": "Artefacts show ability better than claims."
          },
          {
            "q": "Scale level 3 means?",
            "options": [
              "No idea",
              "Can do independently",
              "Can only spell tool name",
              "Never tried"
            ],
            "answer": 1,
            "why": "Level 3 is independent execution."
          }
        ]
      },
      {
        "id": "m14l4",
        "title": "12-Month Roadmap: Beginner to Architect Thinking",
        "mins": 10,
        "goal": "Follow a realistic 12-month plan with weekly hours, projects and milestones.",
        "tanglish": "Daily konjam, weekly project; 12 month la beginner la irundhu architect thinking varaikum poga mudiyum.",
        "body": [
          "Assume 8 to 10 hours a week: weekday short sessions for concepts and SQL practice, weekend longer session for project building. Consistency matters more than occasional 12-hour marathons.",
          "## Months 1 to 3: Foundations",
          "- SQL daily: joins, group by, window functions, CTEs; build e-commerce and banking schemas\n- Data modelling: entities, keys, normalisation, star schema, slowly changing dimensions\n- Python basics for data: files, APIs, pandas style thinking, Git workflow\n- Milestone: design and query a small warehouse, explain grain and metrics clearly",
          "## Months 4 to 6: Platform and pipelines",
          "- One cloud: object storage, warehouse, orchestration, IAM, cost alerts\n- Batch pipeline with quality checks, incremental load, partitioning and backfill\n- Streaming basics with events, exactly-once thinking and idempotent consumers\n- Milestone: end-to-end pipeline from raw files to dashboard with lineage and runbook",
          "## Months 7 to 9: Governance, security and design reviews",
          "- Catalog, PII masking, RBAC, encryption, retention and audit design\n- Practise design reviews: banking DB, food delivery pipeline, token booking system\n- Cost estimation and tradeoff documents for each design",
          "## Months 10 to 12: Capstones and career",
          "- Two capstone projects with diagrams, code, cost estimate and demo\n- Interview practice: 8 core design questions, SQL rounds, behavioural stories\n- Portfolio README, resume bullets with numbers, apply for data engineer roles with architect growth path",
          "Monthly check: update skills matrix, demo one thing, write lessons learned. If a month slips, cut scope, not quality of understanding."
        ],
        "example": "Weekend project in month 5: ingest 1 lakh order rows daily from files, partition by date, run quality checks for duplicates and null amount, load warehouse fact table, build revenue dashboard, set cost alert, and document failure re-run steps. This one project touches most job skills.",
        "table": {
          "head": [
            "Phase",
            "Focus",
            "Milestone"
          ],
          "rows": [
            [
              "Months 1-3",
              "SQL, modelling, Python",
              "Warehouse schema and queries"
            ],
            [
              "Months 4-6",
              "Cloud, pipelines, streaming",
              "End-to-end pipeline to dashboard"
            ],
            [
              "Months 7-9",
              "Governance and design reviews",
              "Secure design with cost estimate"
            ],
            [
              "Months 10-12",
              "Capstones and interviews",
              "Portfolio and interview readiness"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Spending 6 months only on theory before building anything end to end.",
          "Copying a tutorial exactly without changing data, rules or failure cases to test understanding."
        ],
        "architect": "Career growth is a system too: inputs are weekly learning and projects, feedback is reviews and interviews, output is judgement. Design the loop and keep it running.",
        "quiz": [
          {
            "q": "First 3 months should focus mainly on?",
            "options": [
              "Only ML models",
              "SQL, modelling and Python foundations",
              "Only cloud certificates",
              "Only interview tricks"
            ],
            "answer": 1,
            "why": "Foundations support every later design skill."
          },
          {
            "q": "A good milestone project includes?",
            "options": [
              "Only screenshots",
              "Pipeline, quality checks, dashboard, cost and runbook",
              "Only tool names",
              "No documentation"
            ],
            "answer": 1,
            "why": "End-to-end proof shows job-ready ability."
          },
          {
            "q": "If a month slips, best response?",
            "options": [
              "Quit",
              "Cut scope and keep understanding quality",
              "Skip all practice",
              "Buy more courses"
            ],
            "answer": 1,
            "why": "Smaller finished work beats large unfinished plans."
          }
        ]
      }
    ]
  },
  {
    "id": "m15",
    "num": 15,
    "title": "Capstones and Interviews",
    "tagline": "Design real systems end to end and explain your decisions clearly",
    "icon": "⬣",
    "lessons": [
      {
        "id": "m15l1",
        "title": "Capstone: Design a Banking Database",
        "mins": 12,
        "goal": "Design core banking tables, ledger, constraints and reporting flow step by step.",
        "tanglish": "Bank design la money thappu poga koodadhu; ledger dhaan hero, balance adhu oda result.",
        "body": [
          "Requirements first: customers hold accounts, transfer money, pay bills, view statement, bank needs audit, fraud checks and regulator reports. Assume 50 lakh customers, 20 lakh transactions a day, peak 2,000 transfers per second.",
          "## Step 1: Core entities",
          "- customer: customer_id, full_name, mobile, email, kyc_status, created_at; mobile unique after verification\n- account: account_id, customer_id, account_type, currency, status, opened_at; one customer can hold many accounts\n- ledger_entry: entry_id, account_id, transaction_id, debit or credit, amount, balance_after, created_at; append-only, never update or delete\n- transaction: transaction_id, from_account, to_account, amount, status, idempotency_key unique, channel, created_at",
          "## Step 2: Integrity rules",
          "Transfer runs in one database transaction: check balance and limits, insert transaction, insert two ledger entries, update cached balance on account. Constraints enforce amount greater than 0, status in allowed list, foreign keys to customer and account.",
          "Balance is derived from ledger; cached balance is for fast read and must reconcile nightly: sum credits minus debits equals cached balance for every account, difference alert if not zero.",
          "## Step 3: Scale and safety",
          "Partition ledger by month, index account_id plus created_at for statements, archive old partitions to cheaper storage while keeping query path for audits. Read replica serves statement and reports so heavy queries do not block transfers.",
          "Security: encrypt PII, mask account number in support view, RBAC by role, audit every balance view and admin change, MFA for high-value transfer above limit.",
          "Data platform: stream transaction events to raw zone, build fact_transactions warehouse, fraud features in near real time, compliance reports from curated layer with lineage to ledger."
        ],
        "example": "Statement query for one account last 30 days uses index on account_id and created_at and returns 120 rows in under 100 ms, while nightly reconciliation over 20 lakh entries runs on replica and warehouse without slowing customer transfers.",
        "table": {
          "head": [
            "Table",
            "Grain",
            "Key rule"
          ],
          "rows": [
            [
              "customer",
              "One row per customer",
              "Verified mobile unique"
            ],
            [
              "account",
              "One row per account",
              "Belongs to one customer"
            ],
            [
              "transaction",
              "One row per money movement",
              "Idempotency key unique"
            ],
            [
              "ledger_entry",
              "One debit or credit line",
              "Append-only, never edited"
            ]
          ]
        },
        "code": "CREATE TABLE ledger_entry (\n  entry_id BIGINT PRIMARY KEY,\n  account_id BIGINT NOT NULL,\n  transaction_id BIGINT NOT NULL,\n  entry_type VARCHAR(6) CHECK (entry_type IN ('DEBIT','CREDIT')),\n  amount DECIMAL(14,2) CHECK (amount > 0),\n  created_at TIMESTAMP NOT NULL\n);",
        "mistakes": [
          "Storing only balance and updating it without ledger history, making audit and dispute handling impossible.",
          "Allowing amount zero or negative through missing check constraint and trusting app code only."
        ],
        "architect": "In banking, correctness and audit beat clever scaling. Start with ledger truth, constraints and reconciliation, then add replicas, partitioning and streaming around that truth.",
        "quiz": [
          {
            "q": "Ledger entries should be?",
            "options": [
              "Edited when wrong silently",
              "Append-only with correction entries if needed",
              "Deleted monthly",
              "Stored only in dashboard"
            ],
            "answer": 1,
            "why": "Append-only history proves every balance change."
          },
          {
            "q": "Nightly reconciliation checks?",
            "options": [
              "Chart colour",
              "Ledger sum equals cached balance",
              "Office attendance",
              "App icon"
            ],
            "answer": 1,
            "why": "It proves derived balance matches ledger truth."
          },
          {
            "q": "Idempotency key unique constraint prevents?",
            "options": [
              "Login",
              "Duplicate transfer on retry",
              "Statement view",
              "Backup"
            ],
            "answer": 1,
            "why": "Repeated request is recognised and not processed twice."
          }
        ]
      },
      {
        "id": "m15l2",
        "title": "Capstone: E-commerce Warehouse Design",
        "mins": 12,
        "goal": "Design star schema, ingestion, quality checks and metrics for e-commerce analytics.",
        "tanglish": "Warehouse na report ku ready aana data; fact la numbers, dimension la details vechukanum.",
        "body": [
          "Business questions first: daily revenue by city and category, refund rate, repeat customer rate, delivery time, top products, marketing campaign return. Assume 5 lakh orders a day, 3 years history, dashboard refresh hourly.",
          "## Step 1: Sources and ingestion",
          "Sources: storefront orders, payment gateway, inventory, delivery partner, marketing clicks. Land raw files or events in object storage partitioned by date, keep original payload, load incrementally by updated_at watermark with 2-hour late-data overlap.",
          "## Step 2: Star schema",
          "- fact_order_item: one row per order item, order_id, product_key, customer_key, date_key, quantity, gross_amount, discount, net_amount, refund_amount\n- dim_customer: customer_key, customer_id, city, segment, signup_date, slowly changing type 2 for city or segment history\n- dim_product: product_key, product_id, category, brand, price_band\n- dim_date: date_key, day, week, month, quarter, is_holiday, is_weekend",
          "## Step 3: Quality and metrics",
          "Checks: order_id plus item_id unique, net_amount equals gross minus discount within 1 paisa tolerance, status in allowed list, payment total reconciles with gateway daily file, row count change alert if volume drops 30 percent.",
          "Metric definitions stored in catalog: net_revenue equals sum net_amount minus refunds, repeat customer means more than one paid order in 90 days, delivery time from paid_at to delivered_at in hours.",
          "## Step 4: Performance and cost",
          "Partition fact by order_date, cluster or sort by city and category if commonly filtered, aggregate daily summary table for executive dashboard, auto-suspend warehouse compute at night, tag cost by team."
        ],
        "example": "Marketing asks why revenue fell 8 percent on Tuesday. Analyst slices fact_order_item by category and city in seconds, finds one city delivery delay caused cancellations, and checks lineage to confirm pipeline loaded fully. Decision: fix delivery capacity, not change pricing.",
        "table": {
          "head": [
            "Table",
            "Type",
            "Grain or content"
          ],
          "rows": [
            [
              "fact_order_item",
              "Fact",
              "One row per order item with amounts"
            ],
            [
              "dim_customer",
              "Dimension",
              "Customer city, segment, history"
            ],
            [
              "dim_product",
              "Dimension",
              "Category, brand, price band"
            ],
            [
              "dim_date",
              "Dimension",
              "Calendar and holiday flags"
            ],
            [
              "daily_sales_summary",
              "Aggregate",
              "One row per day, city, category"
            ]
          ]
        },
        "code": "SELECT d.month, p.category, SUM(f.net_amount - f.refund_amount) AS net_revenue\nFROM fact_order_item f\nJOIN dim_date d ON f.date_key = d.date_key\nJOIN dim_product p ON f.product_key = p.product_key\nGROUP BY d.month, p.category\nORDER BY d.month, net_revenue DESC;",
        "mistakes": [
          "Making fact grain unclear, mixing order-level and item-level rows, causing revenue double count.",
          "Overwriting customer city history so past sales move to new city in old reports."
        ],
        "architect": "Start warehouse design from business questions and grain. If grain and metric definitions are clear, tables, checks and dashboards follow naturally.",
        "quiz": [
          {
            "q": "Fact table mainly stores?",
            "options": [
              "Measurable events and amounts",
              "Only passwords",
              "Office address",
              "Chart images"
            ],
            "answer": 0,
            "why": "Facts hold measures like amount and quantity."
          },
          {
            "q": "Slowly changing dimension type 2 is used to?",
            "options": [
              "Delete history",
              "Keep history of changing attributes like city",
              "Speed login",
              "Hide data"
            ],
            "answer": 1,
            "why": "It preserves attribute value as of each time period."
          },
          {
            "q": "Late data overlap in incremental load helps?",
            "options": [
              "Catch records arriving after watermark",
              "Delete duplicates only",
              "Change currency",
              "Avoid indexes"
            ],
            "answer": 0,
            "why": "Overlap window prevents missing late updates."
          }
        ]
      },
      {
        "id": "m15l3",
        "title": "Capstone: Real-Time Food Delivery Pipeline",
        "mins": 12,
        "goal": "Design streaming pipeline for orders, rider location, ETA and live operations dashboard.",
        "tanglish": "Food delivery la seconds mukkiyam; order, rider location, ETA ellam live a move aaganum.",
        "body": [
          "Requirements: customer orders food, hotel accepts and prepares, rider picks up and delivers, customer sees live status and ETA, operations team sees stuck orders. Assume 1 lakh orders a day in one city, peak 300 orders per minute, rider location every 10 seconds from 5,000 active riders.",
          "## Step 1: Event design",
          "- Order events: order_placed, hotel_accepted, food_ready, rider_assigned, picked_up, delivered, cancelled; each with order_id, event_time, actor and idempotency key\n- Location events: rider_id, latitude, longitude, timestamp; high volume, short useful life, store sampled history not every ping forever\n- Payment events: payment_success, refund_initiated, refund_success from gateway webhook",
          "## Step 2: Streaming flow",
          "Events go to streaming platform topics partitioned by order_id or city. Stream processor validates, deduplicates by event id, updates current order state in key-value store, computes ETA features, and writes clean events to lake for warehouse.",
          "Customer app reads order state from cache or key-value store in under 100 ms, not by scanning event history. Operations dashboard reads aggregated stream: orders by status and area every 30 seconds, alert if hotel_accepted missing for 5 minutes.",
          "## Step 3: Failure and consistency",
          "Consumers must be idempotent because events can repeat. Out-of-order events handled by event_time and state machine rules: delivered cannot move back to picked_up. Dead letter queue holds poison events for inspection instead of blocking stream.",
          "Relational order database remains truth for order and payment; streaming state is fast serving copy rebuilt from events if needed. Warehouse receives events for delivery time, cancellation reason and rider utilisation analysis.",
          "Privacy: rider and customer exact location visible only to involved parties during active order, masked or city-level in analytics, location history retention short, for example 30 days raw then aggregated."
        ],
        "example": "Peak rain evening: orders jump 2.5 times, ETA model uses live hotel prep delay and rider speed, app shows honest 55 minutes instead of fake 30. Cancellations drop because customers decide with true expectation, and operations adds rider incentives in two high-demand areas.",
        "table": {
          "head": [
            "Component",
            "Job",
            "Target"
          ],
          "rows": [
            [
              "Event stream",
              "Move order and location events",
              "Seconds latency"
            ],
            [
              "Stream processor",
              "Validate, dedupe, update state",
              "Idempotent handling"
            ],
            [
              "State store",
              "Current order status and ETA",
              "Under 100 ms read"
            ],
            [
              "Warehouse",
              "History and analysis",
              "Hourly or daily aggregates"
            ],
            [
              "Alerting",
              "Stuck order detection",
              "Alert within 5 minutes"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Storing every rider location ping forever in warehouse and paying storage and privacy cost with no use.",
          "Assuming events arrive once and in order; real streams repeat and reorder."
        ],
        "architect": "Separate live state, event history and analytics. Each has different latency, retention and privacy needs; forcing one store to do all three creates cost and risk.",
        "quiz": [
          {
            "q": "Customer live order status should read from?",
            "options": [
              "Warehouse history scan",
              "Fast state store or cache",
              "Monthly archive",
              "Email inbox"
            ],
            "answer": 1,
            "why": "Live status needs millisecond key lookup."
          },
          {
            "q": "Idempotent consumer means?",
            "options": [
              "Repeated event does not double-apply",
              "Events are deleted",
              "No validation",
              "Only one user"
            ],
            "answer": 0,
            "why": "Duplicates are safe in streaming systems."
          },
          {
            "q": "Exact location in analytics should be?",
            "options": [
              "Shown to everyone",
              "Aggregated or masked with short retention",
              "Kept forever raw",
              "Posted publicly"
            ],
            "answer": 1,
            "why": "Privacy needs minimum location detail and retention."
          }
        ]
      },
      {
        "id": "m15l4",
        "title": "Architecture Review Checklist and Interview Bank",
        "mins": 14,
        "goal": "Review any design with a checklist and answer 8 common interview questions with model answers.",
        "tanglish": "Interview la tool peru mattum sollaadhinga; why, scale, risk, cost nu reason sollunga, adhu dhaan architect answer.",
        "body": [
          "Review checklist before approving any design: business outcome and owner clear; volume, peak rate, latency and retention numbers stated; source truth identified; data model grain clear; ingestion handles duplicates, late data and re-run; security covers PII, RBAC, encryption and audit; quality checks and reconciliation defined; failure modes and recovery tested; cost estimate with growth trigger; catalog, lineage, runbook and SLA ready. If any item is missing, design is not ready.",
          "Q1: How do you choose between SQL and NoSQL? Model answer: Start from access pattern and consistency. Relational for transactions, joins and integrity; document for flexible self-contained records; key-value for huge scale key lookup; warehouse for analytics. Many systems combine stores with one clear source of truth.",
          "Q2: How do you design a pipeline that can re-run safely? Model answer: Keep raw original data, make loads idempotent with keys and merge logic, partition by date, track watermark, support backfill for a date range, and validate row counts and totals before publishing.",
          "Q3: Dashboard numbers do not match finance. What do you do? Model answer: Compare metric definitions first, then grain, filters, time zone, cut-off and refund handling. Trace lineage backwards, reconcile totals at each layer, and fix definition or pipeline at root, not by patching chart.",
          "Q4: How do you handle PII in analytics? Model answer: Classify data, minimise collection, mask or hash identifiers, give analysts aggregated or de-identified views, encrypt in transit and at rest, enforce RBAC and audit, set retention and deletion flow.",
          "Q5: Batch or streaming, how decide? Model answer: Ask decision latency. If action needed in seconds, like fraud block or live ETA, stream. If hourly or daily report is enough, batch is cheaper and simpler. Hybrid is common: stream for live state, batch for reconciliation and history.",
          "Q6: How do you control cloud data cost? Model answer: Partition and filter scans, right-size and auto-suspend compute, lifecycle storage to archive, avoid needless egress, cache hot results, tag resources and set budget alerts with owner review.",
          "Q7: How do you ensure data quality? Model answer: Define quality rules with business owner, check completeness, uniqueness, validity and timeliness in pipeline, quarantine bad rows, alert on threshold breach, publish quality status in catalog, and reconcile money totals with source.",
          "Q8: Design a token-booking system data layer. Model answer: Relational DB as booking truth with one active token rule, cache or key-value for live queue status, events for table-free auto-call, location rule showing live detail only within 500 metres, payment confirmation by gateway webhook or owner check, warehouse for wait-time analytics, RBAC for customer and hotel owner, audit for queue changes."
        ],
        "example": "In interview, structure every design answer as: requirements and numbers, source of truth, data model, flow layers, scale and failure handling, security and governance, cost, then tradeoffs and alternatives. This order shows architect thinking even if tool names differ from interviewer expectation.",
        "table": {
          "head": [
            "Review area",
            "Pass question"
          ],
          "rows": [
            [
              "Business",
              "Outcome, owner and metric definition clear?"
            ],
            [
              "Scale",
              "Volume, peak, latency and retention numbers given?"
            ],
            [
              "Reliability",
              "Duplicates, late data, re-run and recovery handled?"
            ],
            [
              "Security",
              "PII, RBAC, encryption, audit and retention covered?"
            ],
            [
              "Cost",
              "Monthly estimate and growth trigger stated?"
            ],
            [
              "Operations",
              "Catalog, lineage, alerts, SLA and runbook ready?"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Answering interview design questions with tool names only and no numbers, risks or tradeoffs.",
          "Approving a design with no owner, no quality checks and no recovery plan because diagram looks neat."
        ],
        "architect": "A strong review is kind but firm: praise clear parts, name missing numbers and risks, ask for alternatives and cost, and record decision with owner and review date.",
        "quiz": [
          {
            "q": "Best interview design answer structure starts with?",
            "options": [
              "Tool logos",
              "Requirements, numbers and source of truth",
              "Salary expectation",
              "Chart colours"
            ],
            "answer": 1,
            "why": "Requirements and scale drive every later choice."
          },
          {
            "q": "Streaming is justified when?",
            "options": [
              "Report is monthly",
              "Decision or action needed in seconds",
              "Data is tiny",
              "Nobody reads it"
            ],
            "answer": 1,
            "why": "Latency need justifies streaming complexity and cost."
          },
          {
            "q": "Design review must check cost because?",
            "options": [
              "Cost is architecture quality with growth impact",
              "Finance likes meetings",
              "Cloud is always free",
              "Storage never bills"
            ],
            "answer": 0,
            "why": "Cost estimate prevents bill surprise and guides tradeoffs."
          }
        ]
      }
    ]
  }
];
