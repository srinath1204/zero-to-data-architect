window.CONTENT_B = [
  {
    "id": "m6",
    "num": 6,
    "title": "Insert Path Step-by-Step",
    "tagline": "What really happens when one new row enters the database",
    "icon": "◈",
    "lessons": [
      {
        "id": "m6l1",
        "title": "Validation and the Before-Insert Checklist",
        "mins": 8,
        "goal": "Check data before insert so bad rows never enter the system.",
        "tanglish": "Insert panna munnadi data correct-a nu check pannunga, illana thappu data ulla poirum.",
        "body": [
          "An insert looks simple: one row goes in. But a good system checks the row in layers before saving it. If a bad row enters, every report, bill and search after that can become wrong. Fixing bad data later is much costlier than rejecting it at the door.",
          "Layer 1: App validation. The app checks things a human understands: is the mobile number 10 digits, is the party size between 1 and 20, is the booking time in the future. App checks give fast, friendly error messages. Example: party size 0 or 500 should be rejected in 1 millisecond, without touching the database.",
          "## Layer 2: Database validation",
          "The database is the last gate. Even if the app has a bug, or another app writes directly, database rules still protect the data. Never trust only the app. A second service, a script, or a manual SQL run can bypass app checks completely.",
          "- Required fields are present and not empty; Types are correct: number is a number, date is a real date",
          "- Ranges are sane: price above 0, quantity at least 1, discount at most 100 percent; Referenced rows exist: the hotel id and customer id are real",
          "- No duplicate business key: same booking reference cannot come twice",
          "## The before-insert checklist",
          "Before designing any insert, answer five questions. What is the unique identity of this row? Which fields are compulsory? Which other tables must it point to? What values are allowed? What happens if the same request comes twice because of a network retry? If you cannot answer these, the table design is not ready.",
          "Think about volume too. One insert per second is easy. At 500 inserts per second, every extra check that queries another table adds load. Keep checks cheap: use indexed lookups, not full table scans, for existence checks."
        ],
        "example": "A hotel token app receives party size 0 from a buggy screen. App validation rejects it instantly. If that check was missing, the database check constraint party_size >= 1 rejects it. Two layers, one bad row stopped.",
        "table": {
          "head": [
            "Check",
            "Where",
            "Why"
          ],
          "rows": [
            [
              "Mobile format",
              "App",
              "Fast friendly error"
            ],
            [
              "Party size 1 to 20",
              "App and database",
              "Business rule, double safety"
            ],
            [
              "Hotel id exists",
              "Database foreign key",
              "Cannot trust the app alone"
            ],
            [
              "Unique booking ref",
              "Database unique",
              "Stops retry duplicates"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Validating only in the app and leaving the database open to bad rows",
          "Accepting empty string and NULL as the same thing without a clear rule"
        ],
        "architect": "Decide which rules are business rules that may change often (keep in app) and which are data truth that must never break (put in database). Data truth always gets a database constraint.",
        "quiz": [
          {
            "q": "Why validate in the database if the app already checks?",
            "options": [
              "Database checks are faster for users",
              "Other apps or scripts can bypass app checks",
              "It removes the need for app checks",
              "It makes tables smaller"
            ],
            "answer": 1,
            "why": "The database is the last gate. Any writer that skips the app still faces database rules."
          },
          {
            "q": "Which question belongs in the before-insert checklist?",
            "options": [
              "What colour is the button",
              "What happens if the same request comes twice",
              "How many screens are in the app",
              "Who designed the logo"
            ],
            "answer": 1,
            "why": "Retries are normal. You must decide duplicate behaviour before building the insert."
          },
          {
            "q": "Party size 500 for a small hotel table should be rejected because:",
            "options": [
              "500 is an unlucky number",
              "Range checks catch impossible business values early",
              "Databases cannot store 500",
              "It slows the network"
            ],
            "answer": 1,
            "why": "Sane range limits stop impossible values at the door."
          }
        ]
      },
      {
        "id": "m6l2",
        "title": "Constraints: PK, FK, Unique, Check, Not Null, Default",
        "mins": 10,
        "goal": "Use database constraints to guarantee data truth in every row.",
        "tanglish": "Constraint na database oda strict rule; thappu row vandha database-ve reject pannirum.",
        "body": [
          "Constraints are rules the database enforces on every insert and update, no exceptions. They are your strongest data quality tool because they work even when app code is buggy.",
          "## Primary key (PK)",
          "The primary key uniquely identifies each row, like token id 101. It cannot be NULL and cannot repeat. Most tables use a generated id: BIGINT generated by the database. Never use mobile number as primary key, because a customer can change numbers.",
          "## Foreign key (FK)",
          "A foreign key links a row to another table. A booking row points to a hotel row and a customer row. If the hotel id does not exist, insert fails. This stops orphan rows that point to nothing. FK also controls delete: you can block deleting a hotel that still has bookings.",
          "## Unique, check, not null, default",
          "- UNIQUE: value cannot repeat, but may allow one NULL. Use for booking reference and customer mobile plus hotel combination; CHECK: a true or false rule, like amount >= 0 or party_size between 1 and 20.",
          "- NOT NULL: field must always have a value. Use for anything the business cannot work without; DEFAULT: value used when insert does not provide one, like status default pending or created_at default now.",
          "Name your constraints clearly, like ck_booking_party_size. When an insert fails at 2 AM, a clear constraint name tells you exactly which rule broke, instead of a mysterious error code.",
          "Constraints have a small cost: each insert checks them. A unique check uses an index lookup, which is fast. This cost is tiny compared to cleaning duplicate bookings later."
        ],
        "example": "Two customers tap book at the same second for the last table. A unique constraint on hotel id plus slot plus table id lets only one insert succeed. The other gets a clean error instead of a double booking.",
        "table": {
          "head": [
            "Constraint",
            "Stops what",
            "Example"
          ],
          "rows": [
            [
              "Primary key",
              "Duplicate or missing identity",
              "token id"
            ],
            [
              "Foreign key",
              "Row pointing to nothing",
              "booking hotel id"
            ],
            [
              "Unique",
              "Repeated business key",
              "booking reference"
            ],
            [
              "Check",
              "Impossible values",
              "amount >= 0"
            ],
            [
              "Not null",
              "Missing compulsory data",
              "customer name"
            ],
            [
              "Default",
              "Forgotten common value",
              "status pending"
            ]
          ]
        },
        "code": "CREATE TABLE booking (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  booking_ref TEXT NOT NULL UNIQUE,\n  hotel_id BIGINT NOT NULL REFERENCES hotel(id),\n  customer_id BIGINT NOT NULL REFERENCES customer(id),\n  party_size INT NOT NULL CHECK (party_size BETWEEN 1 AND 20),\n  amount NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (amount >= 0),\n  status TEXT NOT NULL DEFAULT 'pending',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  CONSTRAINT uq_booking_hotel_slot UNIQUE (hotel_id, booking_ref)\n);",
        "mistakes": [
          "Using mobile number or email as primary key even though people change them",
          "Making every column nullable, so missing data hides silently"
        ],
        "architect": "For each column ask: can this ever be empty, can it repeat, what values are legal, what is the safe default. Your answers become constraints. Write them on day one, not after bad data arrives.",
        "quiz": [
          {
            "q": "A booking insert fails because hotel_id 9999 does not exist. Which constraint stopped it?",
            "options": [
              "Check",
              "Default",
              "Foreign key",
              "Unique"
            ],
            "answer": 2,
            "why": "Foreign key ensures the referenced hotel row really exists."
          },
          {
            "q": "Best use of a DEFAULT is:",
            "options": [
              "Hiding missing compulsory data",
              "Filling a common value like status pending",
              "Replacing the primary key",
              "Allowing duplicates"
            ],
            "answer": 1,
            "why": "Defaults fill predictable values so inserts stay simple and consistent."
          },
          {
            "q": "Why not use mobile number as primary key?",
            "options": [
              "Numbers are too long",
              "Customers can change numbers and numbers can be reused",
              "Databases hate numbers",
              "It makes queries colourful"
            ],
            "answer": 1,
            "why": "Identity must be stable forever. Contact details change."
          }
        ]
      },
      {
        "id": "m6l3",
        "title": "WAL, Index Maintenance, Commit and Replication",
        "mins": 10,
        "goal": "Trace the exact sequence inside the database during one insert.",
        "tanglish": "Insert aana odane data safe aaguradhu WAL, commit ellam serndhu dhaan nadakkum.",
        "body": [
          "When you run INSERT, the database does several steps in a strict order. Understanding this order explains speed, safety and why a crash does not lose committed data.",
          "Step 1: Write-ahead log (WAL). First, the database writes the change into the WAL, a sequential log file on disk. Writing sequentially is fast. Only after the WAL record is safely on disk can the transaction be called committed. The main table files are updated later in the background. If power fails, the database replays the WAL on restart and recovers every committed row.",
          "Step 2: Table and index maintenance. The new row is placed in the table storage, usually in a page held in memory first. Every index on the table must also get a new entry. A table with 5 indexes does 6 writes for one insert: 1 table plus 5 indexes. This is why too many indexes slow down inserts.",
          "Step 3: Commit. Commit means: this change is permanent and visible to others. Before commit, other users do not see your uncommitted row. After commit, even a server crash cannot remove it, because the WAL is already on disk. A typical commit takes 1 to 5 milliseconds on good storage.",
          "## Step 4: Replication",
          "The WAL stream is sent to replica servers. Each replica replays the same changes and stays as a copy. With asynchronous replication, the main server commits first and replicas catch up milliseconds or seconds later. With synchronous replication, commit waits until at least one replica confirms, which is safer but slower.",
          "- Insert received and validated; WAL record written and flushed to disk",
          "- Row added to table page, entries added to each index; Commit confirmed to the app",
          "- WAL shipped to replicas, replicas replay it",
          "If the app does not receive the commit confirmation because the network dropped, the row may still be committed. That uncertainty is exactly why idempotency, covered next lesson, matters."
        ],
        "example": "A customer books a token and the server loses power one second later. On restart, WAL replay restores the booking because commit had flushed the WAL. The customer still has a valid token.",
        "table": {
          "head": [
            "Step",
            "What happens",
            "If it fails"
          ],
          "rows": [
            [
              "WAL write",
              "Change logged sequentially",
              "Transaction not committed"
            ],
            [
              "Index update",
              "Each index gets an entry",
              "Insert becomes slower"
            ],
            [
              "Commit",
              "Change permanent and visible",
              "App must retry safely"
            ],
            [
              "Replication",
              "Replicas replay WAL",
              "Replica may lag behind"
            ]
          ]
        },
        "code": "BEGIN;\nINSERT INTO booking (booking_ref, hotel_id, customer_id, party_size)\nVALUES ('BK-1001', 12, 55, 4);\nCOMMIT;",
        "mistakes": [
          "Thinking data is safe only when it reaches the table file, ignoring the WAL",
          "Adding many indexes without counting insert cost"
        ],
        "architect": "Every insert pays for WAL flush, index maintenance and replication. When someone asks for 10,000 inserts per second, count indexes and replication mode first, hardware second.",
        "quiz": [
          {
            "q": "What is written first during a safe commit?",
            "options": [
              "The report",
              "The WAL record",
              "The replica screen",
              "The backup"
            ],
            "answer": 1,
            "why": "Write-ahead means log first, so recovery can replay committed changes."
          },
          {
            "q": "A table has 5 indexes. One insert updates roughly how many structures?",
            "options": [
              "1",
              "3",
              "6",
              "50"
            ],
            "answer": 2,
            "why": "One table write plus five index entries equals six writes."
          },
          {
            "q": "Asynchronous replication means:",
            "options": [
              "No replicas exist",
              "Commit happens before replicas confirm",
              "Data is never copied",
              "Inserts are blocked forever"
            ],
            "answer": 1,
            "why": "Main server commits first; replicas catch up shortly after."
          }
        ]
      },
      {
        "id": "m6l4",
        "title": "Bulk Insert, Upsert, Idempotency and Deduplication",
        "mins": 10,
        "goal": "Insert many rows fast and handle retries without duplicates.",
        "tanglish": "Same request rendu vaati vandhaalum oru row dhaan varanum, adhu dhaan idempotency.",
        "body": [
          "Real systems rarely insert one row at a time forever. Menus load in bulk, payments retry, and networks fail. You need patterns for volume and repetition.",
          "Bulk insert. Inserting 10,000 rows one by one means 10,000 network round trips. At 2 milliseconds each, that is 20 seconds. A bulk insert sends rows in batches of 500 to 1,000 in one statement or a COPY command. The same 10,000 rows can finish in under 1 second. Batch inside one transaction, but keep batches moderate so one failure does not roll back everything.",
          "## Upsert: insert or update",
          "Upsert means: insert this row, but if the unique key already exists, update it instead. It is perfect for syncing a hotel menu: dish code is unique, price may change. One statement handles both new and existing dishes.",
          "## Idempotency",
          "Idempotent means doing the same operation twice gives the same result as doing it once. Give each request a unique idempotency key from the client, like a booking reference generated before the first attempt. Store it with a unique constraint. If a retry arrives, the database rejects the duplicate or returns the original row. The customer never gets two tokens for one tap.",
          "## Deduplication",
          "- Prevent duplicates with unique constraints on the natural key; Detect duplicates in incoming files by hashing key fields before load",
          "- Decide a winner rule: latest updated_at wins, or first record wins; Keep a log of rejected duplicates for audit, do not silently drop",
          "Deduplication without a winner rule is dangerous. Two rows for the same customer with different mobile numbers: which is correct? The business must decide, not the database."
        ],
        "example": "A customer taps Pay, network drops, app retries automatically. Both attempts carry booking reference BK-1001. The unique constraint allows one row; the retry returns the same booking instead of charging and booking twice.",
        "table": {
          "head": [
            "Pattern",
            "Use when",
            "Key idea"
          ],
          "rows": [
            [
              "Bulk insert",
              "Loading 10,000 menu rows",
              "Batches of 500 to 1000"
            ],
            [
              "Upsert",
              "Syncing prices daily",
              "Insert or update on conflict"
            ],
            [
              "Idempotency key",
              "Payments and bookings retry",
              "Same key, same result"
            ],
            [
              "Deduplication",
              "Merging dirty files",
              "Winner rule decided first"
            ]
          ]
        },
        "code": "INSERT INTO menu_item (hotel_id, dish_code, name, price)\nVALUES (12, 'D101', 'Chicken Biryani', 350),\n       (12, 'D102', 'Veg Biryani', 220)\nON CONFLICT (hotel_id, dish_code)\nDO UPDATE SET price = EXCLUDED.price;",
        "mistakes": [
          "Inserting 50,000 rows one by one in a loop from the app",
          "Retrying a payment insert without an idempotency key"
        ],
        "architect": "Assume every request will be retried and every file will contain duplicates. Design the unique key and winner rule first; speed optimisations come after correctness.",
        "quiz": [
          {
            "q": "Why is bulk insert much faster than row-by-row?",
            "options": [
              "It skips validation",
              "Fewer network round trips and one transaction overhead",
              "It uses no disk",
              "It deletes indexes"
            ],
            "answer": 1,
            "why": "Batching removes thousands of round trips and repeated overhead."
          },
          {
            "q": "An idempotency key mainly protects against:",
            "options": [
              "Slow screens",
              "Duplicate rows from retries",
              "Large tables",
              "Weak passwords"
            ],
            "answer": 1,
            "why": "Same key on retry lets the system return the original result, not create a copy."
          },
          {
            "q": "Upsert is best described as:",
            "options": [
              "Delete then insert always",
              "Insert, or update if the unique key exists",
              "Insert without checking",
              "Update every row"
            ],
            "answer": 1,
            "why": "ON CONFLICT turns a duplicate-key error into a controlled update."
          }
        ]
      }
    ]
  },
  {
    "id": "m7",
    "num": 7,
    "title": "Indexing Deep Dive",
    "tagline": "Make searches fast without making writes slow",
    "icon": "▦",
    "lessons": [
      {
        "id": "m7l1",
        "title": "B-Tree: How Index Search Actually Works",
        "mins": 9,
        "goal": "Explain how a B-tree finds one row among millions in a few steps.",
        "tanglish": "Index na book oda index page maadhiri; full book padikaama correct page-ku poidalaam.",
        "body": [
          "Without an index, finding one booking among 10 million rows means scanning rows one by one. That is a full table scan and can take seconds. An index is a sorted shortcut structure that points to rows.",
          "## The B-tree idea",
          "A B-tree keeps keys sorted in a tree of pages. The top page, the root, holds separator keys that guide you left or right. Each level narrows the search. With a fan-out of about 200 keys per page, a tree of 3 levels can address 200 x 200 x 200 = 8 million entries. So finding one row needs about 3 page reads, not millions.",
          "Each leaf entry stores the key value plus a pointer to the actual row. The database walks root to leaf, finds the pointer, then fetches the row. If the needed pages are already in memory cache, this takes well under 1 millisecond.",
          "## Why sorted order matters",
          "- Equality search: hotel_id = 12 jumps straight to that section; Range search: created_at between Monday and Sunday reads one continuous slice",
          "- Sorting: ORDER BY created_at can read the index in order, no extra sort; Prefix search: name LIKE 'Chi%' can use the index, but '%ani' cannot, because the start is unknown",
          "Think of a phone book sorted by surname. Finding names starting with Ra is fast. Finding everyone whose name ends with raj is slow because the book is not sorted that way. Indexes behave exactly like this.",
          "An index is not free storage. An index on a 10 million row table may take 200 to 400 MB. Five indexes can be larger than the table itself."
        ],
        "example": "A hotel owner searches today's bookings for hotel 12. With an index on hotel_id and created_at, the database reads about 3 index pages plus the matching rows. Without it, it scans all 10 million bookings from every hotel.",
        "table": {
          "head": [
            "Search type",
            "Index helps",
            "Why"
          ],
          "rows": [
            [
              "hotel_id = 12",
              "Yes",
              "Direct jump to section"
            ],
            [
              "created_at range",
              "Yes",
              "Continuous sorted slice"
            ],
            [
              "name LIKE 'Chi%'",
              "Yes",
              "Known prefix"
            ],
            [
              "name LIKE '%ani'",
              "No",
              "Unknown start"
            ],
            [
              "ORDER BY created_at",
              "Yes",
              "Already sorted"
            ]
          ]
        },
        "code": "CREATE INDEX idx_booking_hotel_date\nON booking (hotel_id, created_at);",
        "mistakes": [
          "Expecting an index to help a search with an unknown prefix like '%ani'",
          "Forgetting indexes consume serious disk and memory"
        ],
        "architect": "Design indexes from real queries, not from table columns. List the top 10 searches with their filters and sorting, then build indexes that serve several of them at once.",
        "quiz": [
          {
            "q": "A B-tree with fan-out 200 and 3 levels can address about:",
            "options": [
              "600 entries",
              "40,000 entries",
              "8 million entries",
              "200 entries"
            ],
            "answer": 2,
            "why": "200 multiplied three times equals 8 million."
          },
          {
            "q": "Which search can a normal B-tree index not speed up well?",
            "options": [
              "hotel_id = 12",
              "name LIKE 'Chi%'",
              "name LIKE '%ani'",
              "created_at range"
            ],
            "answer": 2,
            "why": "The starting letters are unknown, so sorted order cannot guide the search."
          },
          {
            "q": "Leaf entries in an index store:",
            "options": [
              "Only colours",
              "Key value plus pointer to the row",
              "The full report",
              "User passwords"
            ],
            "answer": 1,
            "why": "The pointer leads from the index entry to the actual table row."
          }
        ]
      },
      {
        "id": "m7l2",
        "title": "Clustered vs Non-Clustered Indexes",
        "mins": 8,
        "goal": "Know where the actual row lives in each index type.",
        "tanglish": "Clustered index-la row-ve order-la irukkum; non-clustered-la pointer dhaan irukkum.",
        "body": [
          "Both index types help search, but they store data differently. This difference affects speed, storage and how many you can have.",
          "## Clustered index",
          "In a clustered index, the table rows themselves are stored in index key order. The leaf level is the data. Because rows can be physically sorted in only one order, a table can have only one clustered index. Searching by the clustered key is very fast because you land directly on the row, with no extra jump.",
          "Range reads are also fast: bookings for one hotel stored together can be read in sequence. But inserting a row in the middle of the order can force page splits, where a full page divides into two. Random keys like UUIDs cause many page splits; increasing ids insert neatly at the end.",
          "## Non-clustered index",
          "A non-clustered index is a separate structure. Its leaf holds the key plus a pointer, usually the primary key, to the row. Finding data takes two steps: search the index, then fetch the row by pointer. A table can have many non-clustered indexes, one per common search pattern.",
          "- Clustered: data sorted by key, one per table, direct access; Non-clustered: separate sorted list with pointers, many per table, extra jump",
          "- In PostgreSQL, tables are heap stored and all indexes are non-clustered style; the primary key index points to row locations; In MySQL InnoDB, the primary key is the clustered index, so primary key choice is critical",
          "Practical rule: choose a primary key that is small, stable and increasing. BIGINT identity fits perfectly. A large random UUID as clustered key makes the table and every secondary index bigger, because secondary indexes store the primary key as the pointer."
        ],
        "example": "In InnoDB, booking id as clustered key means today's new bookings append at the end, fast and compact. If booking reference text were the clustered key, inserts would land randomly across pages, causing splits and fragmentation.",
        "table": {
          "head": [
            "Feature",
            "Clustered",
            "Non-clustered"
          ],
          "rows": [
            [
              "Leaf contains",
              "Actual row",
              "Key plus pointer"
            ],
            [
              "Count per table",
              "One",
              "Many"
            ],
            [
              "Extra row fetch",
              "No",
              "Yes"
            ],
            [
              "Best key",
              "Small, increasing id",
              "Common search columns"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Using a large random UUID as clustered primary key without thinking about page splits",
          "Assuming every database stores tables the same way"
        ],
        "architect": "Ask which database you are on before choosing keys. The same design behaves differently in PostgreSQL heap storage versus InnoDB clustered storage.",
        "quiz": [
          {
            "q": "Why can a table have only one clustered index?",
            "options": [
              "Licence limit",
              "Rows can be physically sorted in only one order",
              "It uses too much colour",
              "Queries dislike it"
            ],
            "answer": 1,
            "why": "Physical order is single; other orders need separate pointer structures."
          },
          {
            "q": "A non-clustered index leaf stores:",
            "options": [
              "The full row always",
              "Key plus pointer to the row",
              "Nothing",
              "Only NULLs"
            ],
            "answer": 1,
            "why": "You search the index first, then follow the pointer to fetch the row."
          },
          {
            "q": "Best clustered key choice is usually:",
            "options": [
              "Large random text",
              "Customer name",
              "Small increasing id",
              "Mobile number"
            ],
            "answer": 2,
            "why": "Increasing ids append neatly and keep secondary indexes small."
          }
        ]
      },
      {
        "id": "m7l3",
        "title": "Composite, Covering, Partial, Unique, Hash and Full-Text",
        "mins": 10,
        "goal": "Pick the right index type for each query shape.",
        "tanglish": "Ovvoru search-kum ovvoru index type; correct type choose panna dhaan speed varum.",
        "body": [
          "One index type does not fit all queries. Architects choose from a toolbox based on filter columns, returned columns and data shape.",
          "## Composite index",
          "A composite index covers multiple columns in order, like hotel_id, status, created_at. Order matters: it helps queries filtering hotel_id alone, or hotel_id plus status, but not status alone. Put equality columns first and the range or sort column last. This is the leftmost prefix rule.",
          "## Covering index",
          "If the index contains every column the query needs, the database answers from the index alone and never fetches the table row. This is an index-only scan and can be 2 to 5 times faster for dashboards. Add extra columns with INCLUDE so they are stored but not part of sorting.",
          "## Partial and unique indexes",
          "- Partial index: indexes only matching rows, like WHERE status = 'pending'. If pending rows are 1 percent of the table, the index is tiny and fast; Unique index: enforces no duplicates while also speeding search. It is how unique constraints are implemented.",
          "## Hash and full-text indexes",
          "Hash indexes support only exact equality, never ranges or sorting. They can be compact for pure key lookup, but B-tree usually wins because it does more. Full-text indexes break text into words and support searching inside descriptions, like finding dishes containing spicy chicken in any order. A normal B-tree cannot do that.",
          "Match type to question: equality and range need B-tree, word search inside text needs full-text, small hot subset needs partial, dashboard summary needs covering."
        ],
        "example": "A live queue screen asks: pending tokens for hotel 12 ordered by created_at, showing token number and party size. A partial covering composite index on hotel_id, created_at including token number and party size, where status is pending, answers entirely from a tiny index.",
        "table": {
          "head": [
            "Type",
            "Best for",
            "Watch out"
          ],
          "rows": [
            [
              "Composite",
              "Multi-column filters",
              "Column order matters"
            ],
            [
              "Covering",
              "Dashboards, index-only scan",
              "Bigger index size"
            ],
            [
              "Partial",
              "Small hot subset",
              "Query must match condition"
            ],
            [
              "Unique",
              "No duplicates plus search",
              "Insert can fail on conflict"
            ],
            [
              "Hash",
              "Pure equality lookup",
              "No range or sort"
            ],
            [
              "Full-text",
              "Word search in text",
              "Not for exact codes"
            ]
          ]
        },
        "code": "CREATE INDEX idx_booking_pending_queue\nON booking (hotel_id, created_at)\nINCLUDE (token_no, party_size)\nWHERE status = 'pending';",
        "mistakes": [
          "Putting columns in a composite index in random order",
          "Using a hash index then expecting range queries to be fast"
        ],
        "architect": "For each slow query, write its filter, sort and output columns. That triple tells you the index type and column order almost mechanically.",
        "quiz": [
          {
            "q": "Index on hotel_id, status, created_at helps which query most?",
            "options": [
              "status alone",
              "hotel_id and status with date order",
              "created_at alone only",
              "No query"
            ],
            "answer": 1,
            "why": "Leftmost prefix: start from hotel_id, then status, then date."
          },
          {
            "q": "A covering index is fast because:",
            "options": [
              "It deletes rows",
              "Query is answered from index without fetching table rows",
              "It compresses images",
              "It skips validation"
            ],
            "answer": 1,
            "why": "Index-only scan avoids the extra row fetch step."
          },
          {
            "q": "Searching words inside dish descriptions needs:",
            "options": [
              "Hash index",
              "Full-text index",
              "Unique index",
              "No index"
            ],
            "answer": 1,
            "why": "Full-text indexes store individual words for text search."
          }
        ]
      },
      {
        "id": "m7l4",
        "title": "Write Cost, When NOT to Index, CREATE INDEX and EXPLAIN",
        "mins": 10,
        "goal": "Balance read speed against write cost and read a query plan.",
        "tanglish": "Index adhigam aana insert slow aagum; EXPLAIN vechi plan check pannunga.",
        "body": [
          "Every index speeds some reads and slows every write. An insert must update each index; an update to an indexed column must update that index too. A table with 12 indexes can insert 3 to 5 times slower than the same table with 3 indexes.",
          "## When NOT to index",
          "- Tiny tables under a few thousand rows: scanning is already fast; Columns with very few distinct values alone, like a yes or no flag on a huge table, unless combined with other columns",
          "- Write-heavy log tables where reads are rare and always by time; Columns nobody filters or sorts by: an unused index is pure cost",
          "- Duplicate indexes: hotel_id alone is redundant if hotel_id, created_at already exists",
          "Review index usage monthly. Databases track how often each index is used. An index with zero reads in 30 days is a candidate for removal, after checking month-end reports.",
          "## Reading EXPLAIN",
          "EXPLAIN shows the plan the database chose: scan type, estimated rows and cost. Look for Seq Scan on a large table in a user-facing query, that is a warning. Index Scan or Index Only Scan with small row estimates is healthy. Compare estimated rows with actual rows using EXPLAIN ANALYZE; a 100 times difference means statistics are stale or the query shape is tricky.",
          "Create indexes concurrently in production so writes are not blocked while a large index builds. Building an index on 10 million rows can take minutes; locking the table that long would stop bookings."
        ],
        "example": "A booking table grows to 8 million rows and inserts slow down. Usage stats show 4 indexes never read in 60 days. Dropping them cuts insert time from 6 milliseconds to 3 milliseconds with no query getting slower.",
        "table": {
          "head": [
            "EXPLAIN sign",
            "Meaning",
            "Action"
          ],
          "rows": [
            [
              "Seq Scan on big table",
              "Reading every row",
              "Add or fix index"
            ],
            [
              "Index Only Scan",
              "Answered from index",
              "Healthy, keep"
            ],
            [
              "Rows estimate far from actual",
              "Stale statistics",
              "Analyse the table"
            ],
            [
              "Sort step on huge rows",
              "No index provides order",
              "Consider composite index"
            ]
          ]
        },
        "code": "CREATE INDEX CONCURRENTLY idx_booking_customer\nON booking (customer_id, created_at DESC);\n\nEXPLAIN ANALYZE\nSELECT id, status, created_at\nFROM booking\nWHERE customer_id = 55\nORDER BY created_at DESC\nLIMIT 20;",
        "mistakes": [
          "Indexing every column just in case",
          "Building a big index in production without CONCURRENTLY and blocking writes"
        ],
        "architect": "Treat indexes like a budget. Each one must earn its write cost with measured read benefit. Remove unused indexes with the same confidence you add needed ones.",
        "quiz": [
          {
            "q": "Why do many indexes slow inserts?",
            "options": [
              "They use more colours",
              "Each insert must update every index",
              "They block the network",
              "They delete WAL"
            ],
            "answer": 1,
            "why": "One row write plus one entry per index adds up quickly."
          },
          {
            "q": "Seq Scan on an 8 million row table in a live screen usually means:",
            "options": [
              "Perfect plan",
              "Missing or unusable index",
              "Too much RAM",
              "Good caching"
            ],
            "answer": 1,
            "why": "Scanning every row for a user query is a warning sign."
          },
          {
            "q": "CREATE INDEX CONCURRENTLY is used to:",
            "options": [
              "Make index smaller",
              "Avoid blocking writes while building",
              "Skip sorting",
              "Delete duplicates"
            ],
            "answer": 1,
            "why": "Production tables must keep accepting writes during index builds."
          }
        ]
      }
    ]
  },
  {
    "id": "m8",
    "num": 8,
    "title": "Query Processing and Performance",
    "tagline": "How the database turns SQL into a fast plan",
    "icon": "⬢",
    "lessons": [
      {
        "id": "m8l1",
        "title": "Parser, Optimizer and Executor",
        "mins": 9,
        "goal": "Follow SQL through parsing, planning and execution.",
        "tanglish": "SQL ezhudhina, database adha plan panni dhaan execute pannum.",
        "body": [
          "You write what data you want. The database decides how to get it. That decision happens in three stages, and most performance problems live in stage two.",
          "## Stage 1: Parser",
          "The parser checks syntax and meaning: does this table exist, does this column exist, does the user have permission. A typo fails here instantly. The parser produces a query tree, a structured form of your SQL.",
          "## Stage 2: Optimizer",
          "The optimizer considers many possible plans: which index to use, in what order to join tables, whether to sort or use an index for order. For a 5 table join there can be hundreds of candidate plans. It estimates cost for each using statistics about table sizes and value distribution, then picks the cheapest estimated plan. Planning itself must be fast, usually under 1 millisecond for simple queries.",
          "## Stage 3: Executor",
          "The executor runs the chosen plan step by step: scan, filter, join, sort, limit. It pulls rows through the steps like a pipeline. LIMIT 20 can stop early once 20 rows are produced, which is why adding LIMIT makes screens faster.",
          "- Parser: is the SQL valid and allowed; Optimizer: which plan is cheapest by estimate",
          "- Executor: run the plan and return rows",
          "Prepared statements reuse a parsed and planned query with different values, saving planning time when the same query runs thousands of times per second. But a plan chosen for a small hotel may be wrong for a huge hotel, so some databases re-plan when values differ greatly."
        ],
        "example": "SELECT bookings for hotel 12 today. Parser validates it. Optimizer compares full scan of 10 million rows versus index lookup of about 300 rows and picks the index. Executor fetches those 300 rows and returns them in 4 milliseconds.",
        "table": {
          "head": [
            "Stage",
            "Question it answers",
            "Failure looks like"
          ],
          "rows": [
            [
              "Parser",
              "Is SQL valid",
              "Syntax or permission error"
            ],
            [
              "Optimizer",
              "Which plan is cheapest",
              "Slow plan despite good index"
            ],
            [
              "Executor",
              "Run and return rows",
              "High CPU or disk wait"
            ]
          ]
        },
        "code": "EXPLAIN\nSELECT id, status FROM booking\nWHERE hotel_id = 12 AND status = 'pending'\nORDER BY created_at\nLIMIT 50;",
        "mistakes": [
          "Blaming the executor when the optimizer chose a bad plan from stale statistics",
          "Fetching 100,000 rows to the app and filtering there instead of in SQL"
        ],
        "architect": "When a query is slow, first ask which plan was chosen and why. The answer is almost always in statistics, indexes or query shape, not in raw hardware.",
        "quiz": [
          {
            "q": "Which stage chooses between index scan and full scan?",
            "options": [
              "Parser",
              "Optimizer",
              "Executor",
              "Backup"
            ],
            "answer": 1,
            "why": "The optimizer estimates cost of candidate plans and picks the cheapest."
          },
          {
            "q": "Why does LIMIT 20 often make a screen faster?",
            "options": [
              "It deletes other rows",
              "Executor can stop after producing 20 rows",
              "It adds an index",
              "It skips parsing"
            ],
            "answer": 1,
            "why": "Early stop avoids processing rows nobody will see."
          },
          {
            "q": "A syntax error is caught by the:",
            "options": [
              "Executor",
              "Optimizer",
              "Parser",
              "Replica"
            ],
            "answer": 2,
            "why": "Parsing validates SQL structure and names first."
          }
        ]
      },
      {
        "id": "m8l2",
        "title": "Joins: Nested Loop, Hash and Merge",
        "mins": 10,
        "goal": "Choose and recognise the three main join strategies.",
        "tanglish": "Join na rendu table data-va serkuradhu; size poruthu method maarum.",
        "body": [
          "A join combines rows from two tables, like bookings with customer names. The database has three main ways to do it, and picking the right one can change seconds into milliseconds.",
          "## Nested loop join",
          "For each row in the small table, look up matching rows in the other table, ideally using an index. Perfect when one side is small: 50 pending bookings, each lookup of customer by primary key is instant. Terrible when both sides are huge: 1 million times 1 million checks is impossible.",
          "## Hash join",
          "Build a hash table in memory from the smaller table, then scan the larger table once and probe the hash table for matches. Great for large unsorted tables: joining 2 million bookings to 500,000 customers. Needs enough memory; if the hash table spills to disk, speed drops sharply.",
          "## Merge join",
          "If both sides are already sorted on the join key, walk through both in order like merging two sorted lists. Very efficient for large sorted inputs, and common when indexes provide the order. Sorting first just for the join can cost more than hashing.",
          "- Small outer side plus index: nested loop; Large tables, no useful order: hash join",
          "- Both sides sorted by key: merge join",
          "Join order matters as much as join type. Filtering early shrinks rows before joining. Joining bookings filtered to one hotel first, then customers, is far cheaper than joining all bookings then filtering."
        ],
        "example": "Pending queue: 40 bookings joined to customers by id uses nested loop with primary key lookups, done in 2 milliseconds. Monthly revenue joining 3 million bookings to 800 hotels uses hash join, scanning each side once.",
        "table": {
          "head": [
            "Join type",
            "Best when",
            "Risk"
          ],
          "rows": [
            [
              "Nested loop",
              "Small side plus index",
              "Explodes on big tables"
            ],
            [
              "Hash",
              "Large unsorted tables",
              "Memory spill to disk"
            ],
            [
              "Merge",
              "Both sides sorted",
              "Sort cost if not sorted"
            ]
          ]
        },
        "code": "SELECT b.id, b.token_no, c.name, c.mobile\nFROM booking b\nJOIN customer c ON c.id = b.customer_id\nWHERE b.hotel_id = 12 AND b.status = 'pending'\nORDER BY b.created_at;",
        "mistakes": [
          "Joining huge tables without filtering first",
          "Missing index on the foreign key column used in joins"
        ],
        "architect": "Always index foreign keys used in joins and filters. Then trust the optimizer, but verify with EXPLAIN when row counts grow by 10 times.",
        "quiz": [
          {
            "q": "40 bookings joined to customers by primary key best fits:",
            "options": [
              "Hash join",
              "Nested loop with index lookup",
              "Full scan both",
              "Merge with big sort"
            ],
            "answer": 1,
            "why": "Small outer side plus indexed lookup is the nested loop sweet spot."
          },
          {
            "q": "Hash join becomes slow mainly when:",
            "options": [
              "Tables are sorted",
              "Hash table spills from memory to disk",
              "Rows are few",
              "Index exists"
            ],
            "answer": 1,
            "why": "Disk spill destroys the in-memory speed advantage."
          },
          {
            "q": "Merge join shines when:",
            "options": [
              "Both inputs are sorted on the join key",
              "Tables are tiny",
              "No keys exist",
              "Text is long"
            ],
            "answer": 0,
            "why": "Sorted inputs merge in one linear pass."
          }
        ]
      },
      {
        "id": "m8l3",
        "title": "Statistics: How the Optimizer Guesses Row Counts",
        "mins": 9,
        "goal": "Understand estimates and keep statistics fresh.",
        "tanglish": "Statistics dhaan database-ku evlo rows varumnu guess panna help pannum.",
        "body": [
          "The optimizer never runs your query to test plans. It guesses row counts from statistics: table row totals, distinct values per column, and histograms showing value distribution. Good guesses make good plans. Bad guesses make disasters.",
          "## What statistics store",
          "For booking.status, statistics may say: 10 million rows, 4 distinct values, pending is 1 percent, completed is 90 percent. So status = pending estimates 100,000 rows, while status = completed estimates 9 million. The optimizer may use an index for pending but a full scan for completed, correctly, because fetching 90 percent of a table through an index is slower than scanning it.",
          "Histograms handle skew. If one big hotel owns 40 percent of all bookings, an average-based guess would be badly wrong for that hotel. Histograms record that hotel 12 is heavy and hotel 99 is tiny.",
          "## Keeping statistics fresh",
          "- Auto-analyse runs after enough rows change, typically a few percent of the table; After a bulk load of 1 million rows, run ANALYZE manually before peak traffic",
          "- After deleting half a table, statistics still think it is huge until refreshed",
          "Compare estimated versus actual rows in EXPLAIN ANALYZE. If estimate says 10 rows but actual is 200,000, statistics or correlation assumptions are wrong. Multi-column correlation is a classic trap: city and pincode are related, but the optimizer may assume independence and underestimate.",
          "Statistics are cheap insurance. Refreshing them takes seconds to minutes and can fix plans that no index could."
        ],
        "example": "After importing 2 million historical bookings overnight, the morning queue query suddenly takes 8 seconds. Statistics still think the table has 200,000 rows, so a bad plan is chosen. Running ANALYZE refreshes estimates and the same query returns in 30 milliseconds.",
        "table": {
          "head": [
            "Statistic",
            "Tells optimizer",
            "Example"
          ],
          "rows": [
            [
              "Row count",
              "Table size",
              "10 million bookings"
            ],
            [
              "Distinct values",
              "Selectivity of equality",
              "4 statuses"
            ],
            [
              "Histogram",
              "Skewed distribution",
              "One hotel has 40 percent"
            ],
            [
              "Null fraction",
              "Missing data share",
              "2 percent no email"
            ]
          ]
        },
        "code": "ANALYZE booking;\n\nEXPLAIN ANALYZE\nSELECT count(*) FROM booking\nWHERE hotel_id = 12 AND status = 'pending';",
        "mistakes": [
          "Bulk loading millions of rows and never refreshing statistics",
          "Assuming an index will always be used even when matching 90 percent of rows"
        ],
        "architect": "After every big data change, ask: do statistics still describe reality. Put ANALYZE into bulk load jobs as a standard final step.",
        "quiz": [
          {
            "q": "For status = completed matching 90 percent of rows, optimizer may prefer:",
            "options": [
              "Index lookup per row",
              "Full table scan",
              "No scan",
              "Hash index only"
            ],
            "answer": 1,
            "why": "Fetching almost every row through an index costs more than scanning once."
          },
          {
            "q": "Estimated 10 rows but actual 200,000 suggests:",
            "options": [
              "Perfect statistics",
              "Stale or wrong statistics",
              "Too much memory",
              "Good plan"
            ],
            "answer": 1,
            "why": "Big estimate error points to statistics that no longer match data."
          },
          {
            "q": "After a bulk load you should:",
            "options": [
              "Delete indexes",
              "Run ANALYZE to refresh statistics",
              "Restart users",
              "Drop the table"
            ],
            "answer": 1,
            "why": "Fresh statistics let the optimizer choose correct plans."
          }
        ]
      },
      {
        "id": "m8l4",
        "title": "Partitioning, Sharding, Caching and Connection Pooling",
        "mins": 10,
        "goal": "Scale reads and writes beyond one table and one server.",
        "tanglish": "Data perusa aana, pirichu vachu, cache vechi, pool vechi handle pannanum.",
        "body": [
          "One well-indexed table handles millions of rows easily. At hundreds of millions, or thousands of requests per second, you need bigger tools. Use them in order: cache and pooling first, partitioning next, sharding last.",
          "Connection pooling. Each database connection costs memory, roughly 5 to 10 MB, and setup time. 1,000 app connections can crush a database that happily serves 50 active queries. A pool keeps, say, 50 real connections and shares them among 1,000 app requests, queueing briefly. Pooling is the cheapest scale win in most systems.",
          "## Caching",
          "Cache data that is read often and changes rarely: hotel list, menu, timings. A menu read 10,000 times per hour but changed twice a day belongs in cache with a 5 minute expiry. Never cache data where staleness causes harm, like live token position, unless expiry is seconds and the business accepts it.",
          "## Partitioning",
          "Partitioning splits one logical table into physical pieces, usually by month. Bookings for January, February and March live in separate partitions. A query for March reads only March. Dropping old data becomes dropping a partition in milliseconds instead of deleting millions of rows. Indexes are smaller per partition too.",
          "## Sharding",
          "- Sharding splits data across multiple servers by a shard key, like hotel_id; Each shard holds a subset of hotels and handles their traffic",
          "- Joins across shards become hard or impossible; design queries to stay within one shard; Rebalancing when one shard gets hot is painful, so choose the key carefully",
          "Sharding is a one-way door of complexity. Exhaust indexing, caching, pooling, read replicas and partitioning before sharding."
        ],
        "example": "Lunch peak brings 800 requests per second. A pool of 60 connections serves them smoothly. Menu data is cached for 5 minutes, cutting database reads by 70 percent. Bookings partitioned by month keep the hot partition small and fast.",
        "table": {
          "head": [
            "Tool",
            "Solves",
            "Cost"
          ],
          "rows": [
            [
              "Connection pooling",
              "Too many connections",
              "Brief queueing"
            ],
            [
              "Caching",
              "Repeated identical reads",
              "Stale data risk"
            ],
            [
              "Partitioning",
              "Huge table, old data removal",
              "Design by date or key"
            ],
            [
              "Sharding",
              "Write volume beyond one server",
              "Cross-shard joins hard"
            ]
          ]
        },
        "code": "CREATE TABLE booking (\n  id BIGINT NOT NULL,\n  hotel_id BIGINT NOT NULL,\n  created_at TIMESTAMPTZ NOT NULL,\n  status TEXT NOT NULL\n) PARTITION BY RANGE (created_at);",
        "mistakes": [
          "Sharding early when pooling and caching would have solved it",
          "Caching live queue position for 5 minutes and confusing customers"
        ],
        "architect": "Scale in cheap-to-expensive order and measure each step. The best architecture is the simplest one that survives your real peak, with headroom.",
        "quiz": [
          {
            "q": "Connection pooling mainly protects the database from:",
            "options": [
              "Bad SQL",
              "Thousands of mostly idle connections",
              "Large rows",
              "Slow disks"
            ],
            "answer": 1,
            "why": "A small set of shared connections serves many app requests efficiently."
          },
          {
            "q": "Partitioning bookings by month helps because:",
            "options": [
              "Queries read only relevant months and old partitions drop fast",
              "It removes indexes",
              "It encrypts data",
              "It joins faster across servers"
            ],
            "answer": 0,
            "why": "Partition pruning and instant old-data removal are the key wins."
          },
          {
            "q": "Sharding should usually be:",
            "options": [
              "First step",
              "Last resort after simpler scaling",
              "Used for tiny tables",
              "Avoided by deleting data"
            ],
            "answer": 1,
            "why": "Sharding adds major complexity, especially for cross-shard queries."
          }
        ]
      }
    ]
  },
  {
    "id": "m9",
    "num": 9,
    "title": "Data Pipelines",
    "tagline": "Move and clean data reliably, every day, without surprises",
    "icon": "◐",
    "lessons": [
      {
        "id": "m9l1",
        "title": "ETL vs ELT: Where Transformation Happens",
        "mins": 8,
        "goal": "Choose between transforming before or after loading.",
        "tanglish": "ETL na clean panni load pannu; ELT na load panni apram clean pannu.",
        "body": [
          "Pipelines move data from source systems, like the booking app, into a place for reporting and analysis. The big design choice is when you transform, meaning clean and reshape, the data.",
          "## ETL: Extract, Transform, Load",
          "Extract data, transform it in a separate processing step, then load the clean result into the target. Only polished data lands in the warehouse. This suits strict rules, sensitive data that must be masked before storage, and smaller volumes. Downside: if business asks a new question, raw data may be gone, so you must re-extract from source.",
          "## ELT: Extract, Load, Transform",
          "Extract and load raw data first into cheap storage, then transform inside the warehouse using SQL. Raw data is preserved, so new reports can be built later without touching source systems. Modern warehouses are powerful enough to transform billions of rows with SQL. Downside: raw messy or sensitive data sits in storage and needs access control.",
          "- ETL: clean first, store only final; good for compliance and small data; ELT: store raw first, clean with SQL; good for flexibility and big data",
          "- Many real systems mix both: mask sensitive fields during extract, transform the rest in warehouse",
          "Volume decides a lot. At 50,000 rows per day, either works. At 50 million rows per day, ELT with warehouse compute usually wins on cost and speed.",
          "Whichever you choose, keep the raw landing zone immutable: never edit landed files. Transformations read raw and write new curated tables, so any result can be rebuilt and audited."
        ],
        "example": "Daily bookings of 200,000 rows land raw in storage every night (ELT). SQL models build clean hotel revenue tables by morning. When finance later asks for a new discount breakdown, raw data already has it; no re-extract needed.",
        "table": {
          "head": [
            "Aspect",
            "ETL",
            "ELT"
          ],
          "rows": [
            [
              "Transform where",
              "Processing server before load",
              "Inside warehouse after load"
            ],
            [
              "Raw data kept",
              "Often no",
              "Yes"
            ],
            [
              "Sensitive data",
              "Masked before storage",
              "Needs strict access control"
            ],
            [
              "New questions",
              "May need re-extract",
              "Answer from raw"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Deleting raw landed data, then being unable to rebuild a wrong report",
          "Loading unmasked sensitive data into a warehouse everyone can query"
        ],
        "architect": "Default to ELT with an immutable raw zone for flexibility, but mask or drop sensitive fields at extract time. Compliance beats convenience.",
        "quiz": [
          {
            "q": "ELT means transform happens:",
            "options": [
              "Before extract",
              "After loading raw data into the warehouse",
              "Never",
              "In the user browser"
            ],
            "answer": 1,
            "why": "Extract, Load, then Transform inside the warehouse."
          },
          {
            "q": "Keeping raw data helps because:",
            "options": [
              "Reports can be rebuilt and new questions answered",
              "Storage becomes free",
              "Queries need no SQL",
              "Data cleans itself"
            ],
            "answer": 0,
            "why": "Raw preservation enables reprocessing and audit."
          },
          {
            "q": "ETL is often preferred when:",
            "options": [
              "Data is huge and messy",
              "Sensitive data must be masked before storage",
              "Nobody reports",
              "Raw must be kept forever"
            ],
            "answer": 1,
            "why": "Cleaning before load keeps sensitive values out of the target."
          }
        ]
      },
      {
        "id": "m9l2",
        "title": "Transformation, Cleaning and Data Quality Checks",
        "mins": 10,
        "goal": "Clean messy source data and prove it with quality checks.",
        "tanglish": "Data clean illana report thappu; quality check vechi dhaan nambanum.",
        "body": [
          "Source data is always messier than expected: duplicate rows, missing mobiles, amounts as text with commas, dates in three formats, statuses spelled four ways. Transformation turns this into trustworthy tables.",
          "## Common cleaning steps",
          "- Standardise: trim spaces, lower-case emails, map status values to one list like pending, seated, completed, cancelled; Parse types: text '1,250.50' becomes numeric 1250.50; date text becomes a real date",
          "- Deduplicate: one row per booking reference, latest update wins; Handle missing: keep NULL for unknown, never invent a fake mobile number",
          "- Validate ranges: negative amounts and party size above 20 go to a quarantine table for review",
          "Quarantine is key: bad rows are separated with a reason, not silently dropped and not allowed to poison reports. If quarantine suddenly jumps from 10 rows to 10,000, something broke upstream.",
          "## Data quality checks",
          "Checks are automated tests on data, run after every load. Row count within expected range, no null primary keys, amounts sum matches source total within 0.1 percent, freshness: latest booking is under 2 hours old. If a check fails, stop publishing and alert a human. A delayed correct report beats a fast wrong one.",
          "Track quality over time. A dashboard showing duplicate rate, null rate and late data per day turns data arguments into facts."
        ],
        "example": "A source sends status values Completed, completed and DONE. Cleaning maps all three to completed. A quality check then confirms status values are only from the allowed list, and revenue total matches the source file sum of 4,82,500 rupees.",
        "table": {
          "head": [
            "Check",
            "Example rule",
            "On failure"
          ],
          "rows": [
            [
              "Completeness",
              "Row count 180k to 220k",
              "Hold publish, alert"
            ],
            [
              "Uniqueness",
              "No duplicate booking ref",
              "Quarantine duplicates"
            ],
            [
              "Validity",
              "Amount >= 0",
              "Quarantine bad rows"
            ],
            [
              "Freshness",
              "Latest data under 2 hours",
              "Alert pipeline owner"
            ],
            [
              "Reconciliation",
              "Sum matches source",
              "Investigate before report"
            ]
          ]
        },
        "code": "SELECT status, count(*) AS rows_count\nFROM staging_booking\nWHERE status NOT IN ('pending','seated','completed','cancelled')\nGROUP BY status;",
        "mistakes": [
          "Silently dropping bad rows with no quarantine or log",
          "Publishing reports even when quality checks fail"
        ],
        "architect": "Define quality checks with the business: which failures block publishing and which only warn. Write the thresholds down before the first incident.",
        "quiz": [
          {
            "q": "Quarantine table is used to:",
            "options": [
              "Delete all data",
              "Separate bad rows with reasons for review",
              "Speed up joins",
              "Store passwords"
            ],
            "answer": 1,
            "why": "Bad rows are isolated and visible, not dropped or trusted."
          },
          {
            "q": "A reconciliation check compares:",
            "options": [
              "Two logos",
              "Pipeline totals against source totals",
              "User ages",
              "Screen sizes"
            ],
            "answer": 1,
            "why": "Matching sums prove no rows were lost or doubled."
          },
          {
            "q": "Missing mobile number should become:",
            "options": [
              "Fake number 9999999999",
              "NULL meaning unknown",
              "Zero",
              "Hotel number"
            ],
            "answer": 1,
            "why": "Invented data creates false confidence; NULL is honest."
          }
        ]
      },
      {
        "id": "m9l3",
        "title": "Orchestration and Scheduling Pipelines",
        "mins": 9,
        "goal": "Run pipeline steps in order, on time, with retries and alerts.",
        "tanglish": "Pipeline steps order-la, correct time-la, fail aana alert-oda run aaganum.",
        "body": [
          "A pipeline is a chain of steps: extract bookings, load raw, clean, build revenue table, run quality checks, publish. Orchestration is the conductor that runs steps in dependency order, on schedule, and handles failure.",
          "## Dependencies, not just time",
          "Scheduling by clock alone is fragile: revenue step at 6 AM fails if extract finished late at 6:10. Dependency-based orchestration starts revenue only when cleaning succeeds, whenever that is. Draw the graph: each step lists what it needs before it can run.",
          "## Retries and idempotent steps",
          "Networks and APIs fail temporarily. Retry a failed extract 3 times with waiting gaps like 1, 5 and 15 minutes. But retries are safe only if steps are idempotent: rerunning the load for 1 January must replace that day partition, not append duplicates. Design every step so running it twice gives the same result.",
          "- Schedule: daily at 2 AM, hourly for live dashboards, or event triggered on file arrival; Backfill friendly: any past date can be rerun with one parameter",
          "- Alerting: failure message with step name, error and link to logs within minutes; SLA tracking: report ready by 7 AM; alert at 6:30 if still running",
          "Keep steps small and observable. One giant script that does everything is impossible to retry partially or debug. Five clear steps with row counts logged at each stage tell you exactly where data was lost.",
          "Log start time, end time, rows in, rows out and rows quarantined for every run. When finance asks why Tuesday revenue changed, logs answer in minutes."
        ],
        "example": "Nightly pipeline: extract finishes 2:20 AM, cleaning 2:35, revenue model 2:50, quality checks pass 2:55, dashboard refreshes before the 7 AM SLA. One night extract fails, retries succeed at 3:10, and the report is still on time with an alert explaining the delay.",
        "table": {
          "head": [
            "Feature",
            "Why it matters",
            "Example"
          ],
          "rows": [
            [
              "Dependencies",
              "Steps wait for real readiness",
              "Revenue after cleaning"
            ],
            [
              "Retries",
              "Survive temporary failures",
              "3 tries, growing gaps"
            ],
            [
              "Idempotent steps",
              "Safe reruns, no duplicates",
              "Replace day partition"
            ],
            [
              "Alerts and SLA",
              "Humans know before users",
              "Alert if not done by 6:30"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Scheduling steps by fixed clock times with no dependencies",
          "Retry logic on non-idempotent loads that creates duplicates"
        ],
        "architect": "Design the dependency graph and failure behaviour before writing transformation SQL. A correct pipeline that runs unreliably is still a failed product.",
        "quiz": [
          {
            "q": "Dependency-based orchestration beats fixed clock times because:",
            "options": [
              "Clocks are expensive",
              "Steps start when inputs are actually ready",
              "It skips cleaning",
              "It needs no alerts"
            ],
            "answer": 1,
            "why": "Late upstream steps delay downstream safely instead of causing failures."
          },
          {
            "q": "Retries are safe only when steps are:",
            "options": [
              "Fast",
              "Idempotent",
              "Manual",
              "Hidden"
            ],
            "answer": 1,
            "why": "Rerunning must not duplicate or corrupt data."
          },
          {
            "q": "Every pipeline run should log:",
            "options": [
              "Only success",
              "Rows in, rows out, duration and quarantined count",
              "User passwords",
              "Nothing"
            ],
            "answer": 1,
            "why": "Run logs make debugging and audit possible."
          }
        ]
      },
      {
        "id": "m9l4",
        "title": "Schema Evolution, Late Data, Backfill and Exactly-Once",
        "mins": 10,
        "goal": "Handle changing schemas and imperfect delivery without wrong totals.",
        "tanglish": "Schema maarum, data late-a varum; adhellam handle panna dhaan pipeline strong.",
        "body": [
          "Pipelines live for years. Sources add columns, rename fields, send yesterday data tomorrow, and occasionally send the same file twice. Robust design expects all of this.",
          "Schema evolution. Adding a new nullable column is safe: old rows get NULL, new rows fill it. Renaming or deleting a column breaks downstream reports. Use additive changes, version your schemas, and agree a contract with source owners: no breaking change without notice. In raw storage, keep data as received so old and new shapes coexist.",
          "## Late and duplicate data",
          "A booking made Monday may arrive Wednesday because a hotel was offline. If reports only process today partition, Monday revenue stays wrong forever. Solutions: process a rolling window, like reprocess last 7 days nightly, or accept late data into the correct date partition and rebuild affected summaries. Duplicates are handled by deduplication on booking reference with latest update winning.",
          "## Backfill",
          "Backfill means reprocessing history, for example after fixing a revenue bug affecting 90 days. Good pipelines accept a date range parameter and rebuild exactly those partitions. Test backfill on 3 days first, compare totals, then run 90 days. Estimate cost: 90 days at 200,000 rows is 18 million rows, usually minutes in a warehouse.",
          "## Exactly-once thinking",
          "- At-most-once: may lose data, never duplicates. Bad for money; At-least-once: never loses, may duplicate. Standard for pipelines.",
          "- Exactly-once effect: at-least-once delivery plus idempotent processing and deduplication gives one correct result.",
          "True exactly-once delivery across systems is nearly impossible. Architects aim for exactly-once effect: duplicates may arrive, but final tables count each booking once."
        ],
        "example": "A hotel offline on Monday syncs 300 bookings on Wednesday. The pipeline loads them into Monday partition, rebuilds Monday to Wednesday summaries, and revenue corrects itself. The same file arriving again Thursday changes nothing because booking references already exist.",
        "table": {
          "head": [
            "Problem",
            "Design answer",
            "Result"
          ],
          "rows": [
            [
              "New column added",
              "Additive nullable change",
              "Old reports keep working"
            ],
            [
              "Late data",
              "Reprocess rolling 7 days",
              "Past totals self-correct"
            ],
            [
              "Duplicate file",
              "Dedup on booking reference",
              "Counted once"
            ],
            [
              "Bug in history",
              "Backfill date range",
              "History rebuilt safely"
            ]
          ]
        },
        "code": "INSERT INTO clean_booking (booking_ref, hotel_id, amount, booking_date)\nSELECT booking_ref, hotel_id, amount, booking_date\nFROM staging_booking\nON CONFLICT (booking_ref)\nDO UPDATE SET amount = EXCLUDED.amount;",
        "mistakes": [
          "Renaming a source column without telling downstream teams",
          "Processing only today data and ignoring late arrivals"
        ],
        "architect": "Assume schemas change, data arrives late and files repeat. Build rolling reprocessing, deduplication and backfill from day one; retrofitting them during an incident is painful.",
        "quiz": [
          {
            "q": "Safest schema change is:",
            "options": [
              "Rename a column",
              "Delete a column",
              "Add a new nullable column",
              "Change amount to text"
            ],
            "answer": 2,
            "why": "Additive changes do not break existing rows or reports."
          },
          {
            "q": "Exactly-once effect is achieved by:",
            "options": [
              "Hoping networks never fail",
              "At-least-once delivery plus idempotent dedup processing",
              "Deleting duplicates manually monthly",
              "Sending data once and praying"
            ],
            "answer": 1,
            "why": "Duplicates may arrive but final result counts each record once."
          },
          {
            "q": "Late Monday data arriving Wednesday should:",
            "options": [
              "Be ignored",
              "Land in Monday partition and rebuild summaries",
              "Count as Wednesday revenue",
              "Delete Monday report"
            ],
            "answer": 1,
            "why": "Correct date placement keeps history accurate."
          }
        ]
      }
    ]
  },
  {
    "id": "m10",
    "num": 10,
    "title": "Reliability and Scale",
    "tagline": "Survive failures, restore data and plan capacity with numbers",
    "icon": "⬣",
    "lessons": [
      {
        "id": "m10l1",
        "title": "Replication, High Availability and Failover",
        "mins": 10,
        "goal": "Keep the system running when a server fails.",
        "tanglish": "Oru server fail aana innoru server ready-a irukkanum, adhu dhaan HA.",
        "body": [
          "Servers fail: disk dies, power cuts, a bad deploy crashes the process. High availability means the service keeps working, or recovers in minutes, without losing committed data.",
          "## Synchronous vs asynchronous replication",
          "The primary server accepts writes. Replicas copy changes from the WAL stream. With asynchronous replication, primary commits immediately and replicas lag by milliseconds to seconds. Fast, but if primary dies suddenly, the last few committed transactions may exist only on the dead server. With synchronous replication, commit waits for at least one replica to confirm. Safer, but every commit pays network delay, maybe 1 to 10 milliseconds extra within one region.",
          "## Read replicas",
          "Replicas also serve reads: dashboards and reports query replicas so they do not slow booking writes on primary. But replica lag means a customer may not see their just-booked token on a replica read. Read-your-own-write needs care: read from primary right after booking, or wait until replica catches up to that transaction.",
          "## Failover",
          "- Detect: health checks notice primary is down, usually within 10 to 30 seconds; Promote: the most up-to-date replica becomes new primary",
          "- Redirect: app connections switch via a stable endpoint name, not a hard-coded server address; Fence: old primary must not accept writes if it comes back, or data splits into two versions, called split-brain",
          "Failover must be tested, not assumed. Run a game day quarterly: kill the primary in staging or even production during low traffic and measure actual recovery time. Untested failover often fails when needed most.",
          "Availability math: 99.9 percent uptime allows about 43 minutes downtime per month. 99.99 percent allows about 4 minutes. Each extra nine costs much more engineering and infrastructure."
        ],
        "example": "Primary database disk fails at lunch peak. Health check detects in 15 seconds, replica with 0.5 second lag is promoted, apps reconnect through the endpoint, and bookings resume in under 2 minutes. At most a few transactions need reconciliation.",
        "table": {
          "head": [
            "Mode",
            "Commit waits for replica",
            "Risk on primary death"
          ],
          "rows": [
            [
              "Asynchronous",
              "No",
              "Last seconds of data may be lost"
            ],
            [
              "Synchronous",
              "Yes, at least one",
              "Near zero loss, slower commits"
            ],
            [
              "Read replica",
              "Serves reads",
              "Stale reads due to lag"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Hard-coding the primary server address in apps so failover cannot redirect",
          "Never testing failover until a real outage"
        ],
        "architect": "Choose replication mode from data loss tolerance, not habit. Money and bookings justify synchronous within a region; analytics copies can be asynchronous.",
        "quiz": [
          {
            "q": "Synchronous replication trades what for safety?",
            "options": [
              "Disk space for colour",
              "Commit latency for near-zero data loss",
              "Users for servers",
              "Indexes for speed"
            ],
            "answer": 1,
            "why": "Waiting for replica confirmation slows commits but protects data."
          },
          {
            "q": "Split-brain means:",
            "options": [
              "Two primaries accepting writes with diverging data",
              "A fast failover",
              "Replica lag of 1 second",
              "A good backup"
            ],
            "answer": 0,
            "why": "Old primary must be fenced so only one writer exists."
          },
          {
            "q": "99.9 percent monthly uptime allows about:",
            "options": [
              "4 minutes downtime",
              "43 minutes downtime",
              "7 hours downtime",
              "Zero downtime"
            ],
            "answer": 1,
            "why": "0.1 percent of a month is roughly 43 minutes."
          }
        ]
      },
      {
        "id": "m10l2",
        "title": "Backup, Restore and Point-in-Time Recovery",
        "mins": 9,
        "goal": "Recover data after deletion, corruption or disaster.",
        "tanglish": "Backup edukuradhu easy; restore panni paakuradhu dhaan real safety.",
        "body": [
          "Replication protects against server failure, but it faithfully copies mistakes too. Delete all bookings by accident and replicas delete them within seconds. Backups protect against human error, corruption and ransomware.",
          "## Backup types",
          "A full backup copies the whole database: simple to restore, but large and slow for a 500 GB database. Incremental backups copy only changes since the last backup, saving time and storage. Most systems combine a periodic full backup with continuous WAL archiving.",
          "## Point-in-time recovery (PITR)",
          "With a base backup plus archived WAL, you can restore to any moment: for example, 10:58 AM, just before a bad script deleted data at 11:00. PITR is the gold standard for serious systems. It needs WAL archived every few minutes to separate storage, ideally another region.",
          "- 3-2-1 rule: 3 copies, 2 different media or locations, 1 offsite or in another cloud region; Encrypt backups and restrict who can delete them; ransomware targets backups first",
          "- Keep retention aligned to risk: daily backups for 30 days, monthly for a year, as policy requires",
          "## Restore testing",
          "An untested backup is a hope, not a backup. Restore to a separate server monthly, run row count and revenue checks, and time it. If restoring 500 GB takes 6 hours, your recovery plan must honestly say 6 hours, or you need faster methods like snapshots.",
          "Document the restore runbook step by step so a tired engineer at 3 AM can follow it without inventing steps."
        ],
        "example": "A faulty script updates all booking amounts to zero at 11:00 AM. PITR restores the database to 10:58 AM on a new server, correct amounts are copied back, and business resumes with only 2 minutes of bookings to re-enter.",
        "table": {
          "head": [
            "Method",
            "Protects against",
            "Restore speed"
          ],
          "rows": [
            [
              "Replication",
              "Server failure",
              "Minutes, failover"
            ],
            [
              "Full backup",
              "Deletion, corruption",
              "Hours for large DB"
            ],
            [
              "PITR with WAL archive",
              "Mistake at a known time",
              "Depends on WAL replay"
            ],
            [
              "Snapshot",
              "Fast rollback",
              "Minutes, same platform"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Believing replication alone is a backup",
          "Taking backups for a year without ever testing a restore"
        ],
        "architect": "Design recovery first, backup second: decide how far back and how fast you must restore, then choose backup method and test it on schedule.",
        "quiz": [
          {
            "q": "Why does replication not replace backup?",
            "options": [
              "Replicas are slow",
              "Replication copies deletions and corruption too",
              "Replicas need no disk",
              "Backup is colourful"
            ],
            "answer": 1,
            "why": "Mistakes replicate instantly; backups preserve earlier states."
          },
          {
            "q": "PITR lets you restore to:",
            "options": [
              "Only midnight",
              "A chosen moment before an incident",
              "Next week",
              "Any user screen"
            ],
            "answer": 1,
            "why": "Base backup plus WAL replay reaches a precise point in time."
          },
          {
            "q": "The 3-2-1 rule means:",
            "options": [
              "3 users, 2 servers, 1 table",
              "3 copies, 2 media or locations, 1 offsite",
              "3 indexes, 2 queries, 1 report",
              "Backup every 3 hours"
            ],
            "answer": 1,
            "why": "Multiple copies in separate places survive local disasters."
          }
        ]
      },
      {
        "id": "m10l3",
        "title": "RPO and RTO with Real Numbers",
        "mins": 9,
        "goal": "Set recovery targets the business understands and can pay for.",
        "tanglish": "Evlo data loss ok, evlo neram down ok nu number-la decide pannanum.",
        "body": [
          "Two numbers define recovery expectations. They turn vague requests like never lose data and never go down into engineering targets with costs.",
          "## RPO: Recovery Point Objective",
          "RPO is how much data loss is acceptable, measured in time. RPO of 5 minutes means backups or replication must ensure at most 5 minutes of bookings can be lost. RPO of zero means synchronous replication and no committed transaction loss, at higher cost and latency.",
          "## RTO: Recovery Time Objective",
          "RTO is how long the system may be down during recovery. RTO of 30 minutes means service must return within 30 minutes of failure. RTO of 4 hours allows a slower restore from backup. Shorter RTO needs hot standby servers ready to take over, which cost money even while idle.",
          "- Booking system example: RPO 1 minute, RTO 15 minutes, synchronous replica plus automatic failover; Internal report example: RPO 24 hours, RTO 8 hours, nightly backup is enough",
          "- Menu content example: RPO 24 hours, RTO 2 hours, restore from daily snapshot",
          "Put money next to options. If lunch peak revenue is 2,00,000 rupees per hour across hotels, a 4 hour outage risks 8,00,000 rupees. Spending 20,000 rupees monthly on standby replicas is easy to justify with that math.",
          "Agree RPO and RTO per system with business owners, write them down, and test against them. An untested RTO is a guess."
        ],
        "example": "Hotel owners accept losing at most 1 minute of bookings and 15 minutes downtime. Architecture: synchronous replica in another zone, automatic failover tested quarterly, WAL archived every minute. Cost is justified against peak-hour revenue.",
        "table": {
          "head": [
            "System",
            "RPO",
            "RTO",
            "Design"
          ],
          "rows": [
            [
              "Live bookings",
              "1 minute",
              "15 minutes",
              "Sync replica, auto failover"
            ],
            [
              "Daily reports",
              "24 hours",
              "8 hours",
              "Nightly backup restore"
            ],
            [
              "Menu content",
              "24 hours",
              "2 hours",
              "Daily snapshot"
            ],
            [
              "Payments ledger",
              "Zero",
              "30 minutes",
              "Sync replication, PITR"
            ]
          ]
        },
        "code": null,
        "mistakes": [
          "Promising zero data loss and zero downtime without budget",
          "Setting one RPO and RTO for every system regardless of value"
        ],
        "architect": "Ask business owners two questions with rupee examples: how much data loss hurts, and how long down hurts. Their answers size the architecture honestly.",
        "quiz": [
          {
            "q": "RPO of 5 minutes means:",
            "options": [
              "Downtime up to 5 minutes",
              "At most 5 minutes of data may be lost",
              "Backup every 5 days",
              "Queries take 5 minutes"
            ],
            "answer": 1,
            "why": "RPO measures acceptable data loss in time."
          },
          {
            "q": "RTO of 30 minutes requires:",
            "options": [
              "Service restored within 30 minutes",
              "30 backups",
              "30 servers always",
              "No testing"
            ],
            "answer": 0,
            "why": "RTO is the maximum acceptable recovery duration."
          },
          {
            "q": "Shorter RTO usually costs more because:",
            "options": [
              "Standby systems must stay ready",
              "Data becomes smaller",
              "Users pay more",
              "Indexes grow"
            ],
            "answer": 0,
            "why": "Hot standby capacity costs money even while idle."
          }
        ]
      },
      {
        "id": "m10l4",
        "title": "Archiving, Retention and Capacity Planning Math",
        "mins": 10,
        "goal": "Control data growth and forecast storage and load with simple math.",
        "tanglish": "Data evlo perugumnu munname calculate panna, surprise varaadhu.",
        "body": [
          "Data grows every day whether you plan or not. Architects forecast growth, archive cold data, and delete what policy allows, before disks fill at peak hour.",
          "## Archiving and retention",
          "Hot data is recent and queried often: last 90 days of bookings. Warm data is older but occasionally needed: 1 year for reports. Cold archive is kept for legal or audit needs, stored cheaply, restored rarely. Retention policy states how long each type is kept and when it is deleted, considering law and business needs. Deleting personal data after its purpose ends is both good practice and often a legal duty.",
          "Partitioning by month makes archiving easy: detach partitions older than 1 year, move to cheap storage, keep the main table lean and indexes small.",
          "## Capacity planning math",
          "Estimate row size, rows per day, growth rate and index overhead. Example: one booking row is about 300 bytes. Indexes add about 200 bytes per row. Total 500 bytes per booking. At 50,000 bookings per day, growth is 25 MB per day, about 750 MB per month, about 9 GB per year. With 3 copies for replication and backup, plan about 27 GB per year for this table alone.",
          "- Rows per day x bytes per row including indexes = daily growth; Multiply by retention days and copy count for total storage",
          "- Add 30 to 50 percent headroom for peaks, temp space and index rebuilds; Revisit forecast quarterly against actual growth; adjust before 80 percent disk usage",
          "Load math matters too. If peak is 500 requests per second and each query takes 20 milliseconds of database time, you need about 10 concurrent query slots on average, but bursts need 3 times headroom. Measure, do not guess.",
          "Set alerts at 70 and 85 percent disk usage. A full disk stops writes and can corrupt operations; it should never be a surprise."
        ],
        "example": "Forecast: 50,000 bookings daily, 500 bytes each with indexes, equals 25 MB daily and 9 GB yearly. Actual growth after 3 months is 30 MB daily because party details were added. Forecast updates to about 11 GB yearly, and archive of partitions older than 1 year keeps the hot table under 15 GB.",
        "table": {
          "head": [
            "Item",
            "Math",
            "Result"
          ],
          "rows": [
            [
              "Row plus indexes",
              "300 + 200 bytes",
              "500 bytes"
            ],
            [
              "Daily growth",
              "50,000 x 500 bytes",
              "25 MB per day"
            ],
            [
              "Yearly growth",
              "25 MB x 365",
              "About 9 GB"
            ],
            [
              "With 3 copies",
              "9 GB x 3",
              "About 27 GB"
            ],
            [
              "Headroom",
              "Add 40 percent",
              "Plan about 38 GB"
            ]
          ]
        },
        "code": "SELECT date_trunc('month', created_at) AS month,\n       count(*) AS bookings\nFROM booking\nGROUP BY 1\nORDER BY 1;",
        "mistakes": [
          "Keeping all data hot forever until disks fill",
          "Forecasting storage without index and replica copies"
        ],
        "architect": "Capacity planning is simple multiplication done early and reviewed quarterly. Pair it with retention and archiving so growth is a managed curve, not a cliff.",
        "quiz": [
          {
            "q": "50,000 rows daily at 500 bytes each grows by:",
            "options": [
              "2.5 MB daily",
              "25 MB daily",
              "250 MB daily",
              "25 GB daily"
            ],
            "answer": 1,
            "why": "50,000 multiplied by 500 bytes equals 25 million bytes, about 25 MB."
          },
          {
            "q": "Archiving old partitions helps because:",
            "options": [
              "Hot table and indexes stay smaller and faster",
              "Data becomes encrypted",
              "Queries need no index",
              "Users increase"
            ],
            "answer": 0,
            "why": "Cold data moves to cheap storage; hot data stays lean."
          },
          {
            "q": "Disk alerts should fire at:",
            "options": [
              "100 percent only",
              "70 and 85 percent, before full",
              "Never",
              "After failure"
            ],
            "answer": 1,
            "why": "Early warning prevents write-stopping disk-full incidents."
          }
        ]
      }
    ]
  }
];
