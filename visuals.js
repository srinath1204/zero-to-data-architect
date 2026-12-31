/* Zero to Data Architect v1.2.0 — Visual Learning layer + Voice narration.
   All scenes are inline SVG/CSS (no external images/videos, works offline).
   Data-driven: every lesson id -> visual type + labels + step captions.
   Every module -> animated scenario + real-life analogy card. */
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const trunc=(s,n)=>{s=String(s||"");return s.length>n?s.slice(0,n-1)+"…":s};

/* ============ LESSON VISUAL MAP (80/80) ============
   V(type, labels, steps, tanglishLine) */
const V=(type,labels,steps,tang)=>({type,labels,steps,tang});
const LESSON_VISUALS={
/* Module 1 — Data Journey */
m1l1:V("flow",["Event","Source","Gather","Store","Decision"],
 ["A real event happens — a customer books a token.","The app captures it as a record.","Data is gathered into storage.","It is organised so it can be found fast.","A decision improves: seat the next customer."],
 "Event nadandha dhaan data porakkum."),
m1l2:V("decision",["Run business","Understand","Fast writes","Deep questions"],
 ["Running the business needs instant answers: is this seat free?","Understanding needs history: which dish sells on Fridays?","Operational data is small, fresh, write-heavy.","Analytical data is huge, historical, read-heavy."],
 "Daily velai vera, analysis vera — rendu system-um vera."),
m1l3:V("freshness",["Live: 5 sec","1 min","1 hour","Yesterday"],
 ["Fresh data shows the queue right now.","Minutes-old data is fine for a dashboard.","Hourly data suits daily reports.","Yesterday's data can still plan tomorrow's menu."],
 "Data evlo pazhasu? Adhu dhaan freshness."),
m1l4:V("queue",["Customer","Token 42","Counter","Table 7","Bill paid"],
 ["Customer taps Book Token in the app.","Token 42 is created and stored.","Counter sees the live queue update.","Table 7 frees, token 42 is called.","Bill settles — the row becomes history."],
 "Oru token booking dhaan full data journey."), /* Module 2 — Sources */
m2l1:V("flow",["App","API","File","Sensor","Log"],
 ["Apps create data when users act.","APIs bring partner data in.","Files arrive as CSV or Excel dumps.","Sensors stream readings every second.","Logs record everything the system did."],
 "Data pala vazhila varum — app, API, sensor, log."),
m2l2:V("cdc",["Database","Change log","CDC stream","Target"],
 ["A row changes in the source database.","The change is written to the log.","CDC reads the log like a live feed.","The target updates within seconds."],
 "Database change aana udane theriyum — adhu CDC."),
m2l3:V("stream",["Batch truck","Every hour","Stream pipe","Every second"],
 ["Batch loads data in scheduled trucks.","One big load every hour or night.","Streaming flows continuously, drop by drop.","Each event arrives in seconds."],
 "Batch na lorry load, streaming na pipe water."),
m2l4:V("layers",["Raw zone","Clean zone","Serve zone","Schema check"],
 ["Data lands raw, exactly as received.","Cleaning fixes formats and duplicates.","Clean data is served to apps and reports.","Schema is checked at the door or later — a design choice."],
 "Mudhal raw-a vechu, aprom clean pannu."), /* Module 3 — Storage */
m3l1:V("decision",["Files","Relational DB","Cache","Object store"],
 ["Files are simple but hard to query.","Relational DB keeps transactions safe.","Cache keeps hot data in memory for speed.","Object storage holds huge files cheaply."],
 "Ovvoru velai-kum ovvoru storage."),
m3l2:V("table",["Document","Key-Value","Wide-Column","Graph"],
 ["Document stores flexible JSON-like records.","Key-value is a giant dictionary: key → value.","Wide-column spreads rows across many machines.","Graph stores relationships as first-class links."],
 "NoSQL oru family — ovvondrum ovvoru velai."),
m3l3:V("layers",["Data lake","Warehouse","Lakehouse","One copy"],
 ["Lake: raw files, cheap, any format.","Warehouse: cleaned tables, fast reports.","Lakehouse: lake storage + warehouse rules.","One copy serves both — less duplication."],
 "Lake + warehouse serndha lakehouse."),
m3l4:V("race",["OLTP: 1 row","OLAP: 1 crore rows","Write fast","Scan fast"],
 ["OLTP touches one row at a time, instantly.","OLAP scans crores of rows for answers.","OLTP storage optimises writes.","OLAP storage optimises big scans."],
 "OLTP daily velai, OLAP periya kelvi."), /* Module 4 — Modeling */
m4l1:V("er",["Customer","Order","Order Item","Product"],
 ["Entities are the nouns: customer, order, product.","Each entity gets a primary key.","Foreign keys link order → customer.","Relationships have cardinality: one customer, many orders."],
 "Noun dhaan entity, link dhaan relationship."),
m4l2:V("normalize",["One big table","Split: Customer","Split: Order","No repeats"],
 ["One big table repeats customer details everywhere.","Split customers into their own table.","Orders keep only the customer key.","Each fact now lives in exactly one place."],
 "Ore fact, ore idam — adhu normalization."),
m4l3:V("star",["Fact: Sales","Dim: Date","Dim: Product","Dim: Store"],
 ["Fact table holds numbers: amount, quantity.","Dimensions hold context: date, product, store.","The star shape makes report queries simple.","Filter by dimension, sum the fact."],
 "Naduvula numbers, suthi context — star schema."),
m4l4:V("table",["Old address","New address","Valid from","Valid to"],
 ["Customer moves house — history matters.","SCD Type 2 adds a new row, keeps the old.","Valid-from / valid-to mark each version.","Reports can answer 'as of that date'."],
 "Pazhaya value-um venum na history row podu."), /* Module 5 — Inside DB */
m5l1:V("layers",["Disk pages","Buffer pool","RAM cache","Query"],
 ["Data lives on disk in fixed-size pages.","Hot pages are cached in the buffer pool (RAM).","Reading from RAM is ~1000× faster than disk.","A bigger buffer pool = fewer disk trips."],
 "RAM-la irundha speed, disk-la irundha slow."),
m5l2:V("wal",["Change","WAL log","Data page","Checkpoint"],
 ["Every change is written to the WAL log first.","Only then is the data page updated.","Crash? Replay the log to recover.","Checkpoint flushes pages and trims the log."],
 "Mudhal log-la ezhudhu, aprom page-la — crash vandhaalum safe."),
m5l3:V("insert",["Begin","Debit ₹500","Credit ₹500","Commit"],
 ["Transaction begins — all steps together.","Debit one account.","Credit the other account.","Commit: both happen, or neither. That is ACID."],
 "Ellame nadakkum, illa edhuvum nadakkadhu."),
m5l4:V("lock",["Txn A writes","Txn B waits","MVCC snapshot","Deadlock!"],
 ["Transaction A locks the row it writes.","Transaction B must wait its turn.","MVCC lets readers see an old snapshot, no waiting.","Two txns waiting on each other = deadlock — one is killed."],
 "Lock na queue; MVCC na copy paathu padikkalam."), /* Module 6 — Insert Path */
m6l1:V("insert",["Validate","Check keys","Check rules","Insert row"],
 ["Validate the input before it touches the DB.","Primary key must be new and unique.","Business rules checked: amount > 0, status valid.","Only then the row is inserted."],
 "Insert-ku munnaadi check pannu, aprom dhaan podu."),
m6l2:V("table",["PK: unique","FK: parent exists","CHECK: > 0","NOT NULL"],
 ["Primary key rejects duplicate ids.","Foreign key rejects orphan rows.","Check constraint rejects invalid values.","Not-null rejects missing must-have data."],
 "Constraints dhaan gate keeper."),
m6l3:V("wal",["Row arrives","WAL append","Index update","Commit + copy"],
 ["The new row arrives at the engine.","It is appended to the WAL log.","Every index gets a new entry — this costs time.","Commit confirms; replicas receive the change."],
 "Insert na log + index + commit — moonume nadakkum."),
m6l4:V("insert",["Retry same key","Already exists?","Return old row","No duplicate"],
 ["Network retry sends the same request again.","Idempotency key says: seen this before.","The original row is returned.","No duplicate charge, no duplicate row."],
 "Retry vandhaalum ore row dhaan — idempotency."), /* Module 7 — Indexing */
m7l1:V("btree",["Root","Branch","Leaf","Row found"],
 ["Search starts at the root of the B-tree.","Each level narrows the range.","Leaf level points to the exact row.","Crores of rows, only ~4 steps."],
 "Book index maadhiri — page page-a theda vendaam."),
m7l2:V("table",["Clustered: row order","Non-clustered: pointer","One per table","Many allowed"],
 ["Clustered index sorts the actual rows.","Non-clustered stores pointers to rows.","Only one clustered index per table.","Many non-clustered indexes are allowed."],
 "Clustered na row order-eh index; innondru pointer."),
m7l3:V("btree",["(city, date)","Covering cols","Partial: active","Hash: equal only"],
 ["Composite index sorts by city, then date.","Covering index answers without touching the table.","Partial index covers only active rows — smaller.","Hash index is for exact equality only."],
 "Kelvi-ku etha maadhiri index design pannu."),
m7l4:V("race",["With index","Full scan","Write cost","EXPLAIN plan"],
 ["Indexed search finishes in milliseconds.","Full scan reads every single row.","But every index slows down inserts.","EXPLAIN shows which path the DB chose."],
 "Index speed kodukkum, aana insert-la cost edukkkum."), /* Module 8 — Query */
m8l1:V("flow",["SQL text","Parser","Optimizer","Executor","Result"],
 ["You write SQL text.","Parser checks grammar and meaning.","Optimizer picks the cheapest plan.","Executor runs the plan and returns rows."],
 "SQL ezhudhuva, DB plan pottu execute pannum."),
m8l2:V("join",["Orders","Customers","Match keys","Joined rows"],
 ["Two tables need to combine.","Nested loop: look up each row one by one.","Hash join: build a lookup table first.","Merge join: both sorted, walk together."],
 "Join na rendu table-a key vachu otturadhu."),
m8l3:V("optimizer",["Statistics","Histogram","Guess rows","Pick plan"],
 ["DB keeps statistics about your data.","Histograms show value distribution.","Optimizer guesses how many rows match.","Wrong guess → wrong plan → slow query."],
 "Statistics thappa irundha plan-um thappu."),
m8l4:V("shard",["Router","Shard 1","Shard 2","Shard 3","Cache"],
 ["Partitioning splits one table by range or list.","Sharding spreads data across machines.","Router sends each query to the right shard.","Cache + pooling remove repeated work."],
 "Periya table-a pirichu pala machine-la podu."), /* Module 9 — Pipelines */
m9l1:V("etl",["Extract","Transform","Load","vs ELT"],
 ["ETL transforms before loading.","Cleaning happens in a middle engine.","Then clean data loads to warehouse.","ELT loads raw first, transforms inside — cloud style."],
 "ETL munnaadi clean, ELT pinnaadi clean."),
m9l2:V("etl",["Raw rows","Dedupe","Fix formats","Quality gate"],
 ["Raw rows arrive messy.","Duplicates are removed.","Dates, amounts, names are standardised.","Quality gate rejects bad rows with alerts."],
 "Clean pannama report panna koodadhu."),
m9l3:V("flow",["Schedule","Task A","Task B","Retry","Alert"],
 ["Orchestrator runs tasks on schedule.","Tasks depend on each other in order.","Failure triggers automatic retry.","Still failing? Alert a human with context."],
 "Pipeline-ku oru manager dhaan orchestrator."),
m9l4:V("cdc",["New column","Late event","Backfill","Exactly once"],
 ["Schema evolves — new columns appear.","Late data arrives after the report ran.","Backfill reprocesses history safely.","Exactly-once: no loss, no duplicates."],
 "Late data vandhaalum correct-a handle pannanum."), /* Module 10 — Reliability */
m10l1:V("failover",["Primary","Replica","Primary down!","Promote replica"],
 ["Primary serves all writes.","Replica copies every change.","Primary crashes — traffic must move.","Replica is promoted; app continues."],
 "Oru machine ponaalum innondru ready."),
m10l2:V("backup",["Backup Mon","Backup Tue","Crash Wed","Restore to Tue 9pm"],
 ["Backups are taken on schedule.","WAL archive keeps every change.","Crash happens Wednesday.","Point-in-time restore to Tuesday 9 PM."],
 "Backup mattum podhadhu — restore test pannanum."),
m10l3:V("freshness",["RPO: data loss","RTO: downtime","5 min","1 hour"],
 ["RPO: how much data can we lose?","RTO: how long can we be down?","Smaller numbers cost more money.","Business decides, architect designs."],
 "Evlo loss ok, evlo neram down ok — adhu dhaan RPO/RTO."),
m10l4:V("cost",["Rows/day","GB/month","Archive old","Capacity plan"],
 ["Count rows arriving per day.","Convert to GB per month and year.","Archive cold data to cheap storage.","Plan capacity before disk fills up."],
 "Growth-a munnaadiye kanakku podu."), /* Module 11 — Governance */
m11l1:V("maplineage",["Source","Pipeline","Table","Dashboard"],
 ["Catalog lists every table and owner.","Lineage traces data from source to dashboard.","Impact analysis: what breaks if this changes?","Metadata is data about data."],
 "Endha data enga irundhu vandhuchu — lineage sollum."),
m11l2:V("table",["CRM name","Billing name","Golden record","One truth"],
 ["Same customer, different names in each system.","Master data merges them into one golden record.","One source of truth for customer/product.","Ownership decides who fixes quality."],
 "Ore customer, ore unmai — master data."),
m11l3:V("shield",["Name + phone","Masked ****1234","Encrypted","Key vault"],
 ["PII is personal data: name, phone, Aadhaar.","Masking hides it from most viewers.","Encryption scrambles it at rest and in transit.","Keys live in a vault, rotated regularly."],
 "Personal data-va paadhugaakkanum — mask + encrypt."),
m11l4:V("shield",["Login","Role check","Audit log","Compliance"],
 ["User logs in — identity verified.","Role decides what they may see/do.","Every access is written to audit log.","Compliance proves it to regulators."],
 "Yaaru, enna paathaanga — ellame record aaganum."), /* Module 12 — Cloud */
m12l1:V("layers",["Ingest layer","Storage layer","Compute layer","Serve layer"],
 ["Reference architecture has clear layers.","Ingest: batch + streaming entry points.","Storage: lake + warehouse + cache.","Serve: APIs, BI, ML features."],
 "Layer layer-a pirichu design pannu."),
m12l2:V("decision",["AWS","Azure","GCP","Same concepts"],
 ["AWS: S3, Redshift, Glue, Kinesis.","Azure: ADLS, Synapse, Data Factory.","GCP: GCS, BigQuery, Dataflow.","Names differ; concepts are the same."],
 "Cloud peru maarum, concept maaradhu."),
m12l3:V("cost",["Storage ₹","Compute ₹₹","Egress ₹₹₹","Idle waste"],
 ["Storage is usually the cheapest part.","Compute bills by the second it runs.","Egress — data leaving cloud — surprises many.","Idle resources burn money silently."],
 "Cloud bill-la egress dhaan surprise."),
m12l4:V("decision",["Transactions?","Analytics?","Cache?","Files?"],
 ["Transactions → relational DB.","Analytics → warehouse/lakehouse.","Hot reads → cache.","Huge files → object storage."],
 "Velai enna nu paathu store choose pannu."), /* Module 13 — Business */
m13l1:V("value",["Good data","Fast decision","Revenue","Bad data cost"],
 ["Good data enables fast decisions.","Fast decisions win customers.","Data quality shows up as revenue.","Bad data quietly costs money daily."],
 "Nalla data na nalla decision, nalla business."),
m13l2:V("flow",["UPI payment","Bank DB","Fraud check","Statement"],
 ["Customer pays by UPI.","Bank DB records debit + credit atomically.","Fraud engine checks patterns in real time.","Statement and reports read the same truth."],
 "Bank transaction pinnadi ivlo data velai."),
m13l3:V("queue",["Order placed","Kitchen queue","Token called","Delivered"],
 ["Order placed — row created.","Kitchen sees live queue.","Token called when table frees.","Delivery + bill close the loop."],
 "Restaurant token app-um ore data system dhaan."),
m13l4:V("shield",["Patient record","Doctor access","Lab results","Privacy audit"],
 ["Patient record created with strict identity.","Only treating doctors can access.","Lab results join the record.","Every view is audited for privacy."],
 "Health data-la privacy dhaan first."), /* Module 14 — Roles */
m14l1:V("roles",["DBA","Data Engineer","Architect","Analyst"],
 ["DBA keeps the database alive and fast.","Data Engineer builds pipelines that move data.","Architect designs the whole system and trade-offs.","Analyst turns data into answers."],
 "Ovvoru role-kum ovvoru velai."),
m14l2:V("roles",["Design","Build","Operate","Feedback"],
 ["Architect hands design to engineers.","Engineers build; DBA operates.","Problems feed back into design.","Clean handoffs prevent finger-pointing."],
 "Handoff clear-a irundha velai smooth."),
m14l3:V("value",["SQL depth","Systems","Business","Communication"],
 ["Deep SQL and DB internals first.","Then distributed systems and cloud.","Business understanding separates architects.","Communication sells the design."],
 "Technical + business + pesuradhu — moonume venum."),
m14l4:V("flow",["Months 1-3","Months 4-6","Months 7-9","Months 10-12"],
 ["Months 1–3: SQL, modeling, indexing mastery.","Months 4–6: pipelines, cloud, warehousing.","Months 7–9: distributed systems, streaming.","Months 10–12: capstones, reviews, interviews."],
 "12 maasam plan — step by step architect aagalam."), /* Module 15 — Capstones */
m15l1:V("er",["Account","Transaction","Ledger","Audit"],
 ["Banking design starts with accounts + ledger.","Every money move is a ledger entry.","Balance is derived, never just overwritten.","Audit trail proves every rupee."],
 "Bank-la ledger dhaan unmai."),
m15l2:V("star",["Fact: Orders","Dim: Product","Dim: Customer","Dim: Date"],
 ["E-commerce warehouse: fact = orders.","Dimensions: product, customer, date, region.","Daily loads keep reports fresh.","Questions answered in seconds."],
 "Warehouse design na star schema dhaan base."),
m15l3:V("stream",["Order event","Kafka stream","Kitchen app","Rider tracking"],
 ["Order event streams in real time.","Kafka carries events to consumers.","Kitchen app updates instantly.","Rider location streams to customer map."],
 "Food delivery fulla live data dhaan."),
m15l4:V("insert",["Review design","Check scale","Check failure","Interview answer"],
 ["Review: source of truth clear?","Scale math done with real numbers?","Failure plan tested, not assumed?","Interview: structure beats memorising."],
 "Review kelvi dhaan architect-a uruvaakkum.")
};
window.ZDA_LESSON_VISUALS=LESSON_VISUALS;
})();

/* ============ Architect Level lesson visuals (Modules 16-20) + scenarios ============ */
(function(){
"use strict";
const V=(type,labels,steps,tang)=>({type,labels,steps,tang});
Object.assign(window.ZDA_LESSON_VISUALS,{
m16l1:V("cap",["Consistency","Availability","Partition tolerance","Pick 2 in a partition"],
 ["Network partition splits your nodes apart.","Consistency: every read sees the latest write.","Availability: every request gets an answer.","During a partition you cannot have both — choose CP or AP."],
 "Partition vandha C illa A — rendum mudiyadhu."),
m16l2:V("replica",["Write W=2","Read R=2","N=3 nodes","R+W>N ✓"],
 ["Write to 2 of 3 replicas before confirming.","Read from 2 of 3 replicas.","R + W > N guarantees overlap.","Overlap means reads see the latest write."],
 "Quorum kanakku dhaan consistency guarantee."),
m16l3:V("shard",["Hash ring","Node A","Node B","Node C","Add node D"],
 ["Keys are hashed onto a ring.","Each node owns a slice of the ring.","Adding a node moves only nearby keys.","Virtual nodes balance the load evenly."],
 "Ring-la piricha, node add panna konjam dhaan move aagum."),
m16l4:V("failover",["Leader","Followers","Leader down","Election"],
 ["Leader accepts writes, followers copy.","Leader crashes — writes pause briefly.","Followers elect a new leader (Raft).","Fencing stops the old leader causing split-brain."],
 "Leader pona, election-la pudhu leader varum."),
m17l1:V("lsm",["Memtable","Flush SSTable","Compaction","Merged file"],
 ["Writes land in memory memtable — very fast.","Full memtable flushes to an SSTable file.","Compaction merges files in background.","Write-optimised, but reads check more files."],
 "LSM write speed, B-tree read speed."),
m17l2:V("columnar",["Row store","Column store","Scan 1 column","Skip the rest"],
 ["Row store keeps whole rows together.","Column store keeps each column together.","Analytics scans only needed columns.","Compression shrinks columns massively."],
 "Analysis-ku column store dhaan speed."),
m17l3:V("wal",["Postgres MVCC","Vacuum","InnoDB undo","Buffer pool"],
 ["Postgres keeps old row versions for readers.","Vacuum cleans dead versions.","InnoDB uses undo logs + clustered PK.","Both live or die by buffer pool tuning."],
 "Rendu DB-um vera vera ulla velai."),
m17l4:V("optimizer",["Stats stale","Bad guess","Plan flip","HTAP / NewSQL"],
 ["Statistics go stale as data grows.","Optimizer guesses row counts wrongly.","Plan flips to a slow path overnight.","HTAP/NewSQL try OLTP+OLAP in one engine."],
 "Stats pazhasaana plan thappu aagum."),
m18l1:V("layers",["Object files","Table format","Snapshot v42","Time travel"],
 ["Data files sit in cheap object storage.","Iceberg/Delta adds a table format layer.","Each commit creates a snapshot version.","Time travel reads yesterday's snapshot."],
 "Lake mela table rules — adhu lakehouse."),
m18l2:V("stream",["Producer","Kafka topic","Partitions","Consumer group"],
 ["Producers publish events to topics.","Partitions spread load across brokers.","Consumer group shares the reading work.","Exactly-once needs idempotent producers + transactions."],
 "Kafka na periya live queue system."),
m18l3:V("saga",["Order","Payment","Kitchen","Compensate"],
 ["Saga: each step is a local transaction.","Order → payment → kitchen, step by step.","A step fails? Run compensating actions.","Outbox + CDC keep events and DB in sync."],
 "Saga-la thappu na pinnaadiye sari pannuvom."),
m18l4:V("maplineage",["Domain team A","Domain team B","Data contract","Vector search"],
 ["Data mesh: domain teams own their data.","Contracts promise schema + quality.","Semantic layer defines metrics once.","Vector DB powers AI search over embeddings."],
 "Data ownership business team kitta pogum."),
m19l1:V("decision",["Decision","Options","Trade-offs","ADR record"],
 ["Every big choice gets an ADR document.","Options listed with honest trade-offs.","Decision + reasons recorded.","Future team knows why, not just what."],
 "Yen indha decision — ezhudhi vei."),
m19l2:V("tenant",["Tenant A","Tenant B","Tenant C","Shared DB"],
 ["Multi-tenancy: many customers, one system.","Shared tables with tenant_id column.","Or separate schema/DB per tenant.","Expand-contract changes schema with zero downtime."],
 "Apartment maadhiri — ore building, pala veedu."),
m19l3:V("flow",["Dual-write","Backfill","Verify counts","Cut over"],
 ["Migration: write to old + new together.","Backfill history into the new system.","Verify row counts and checksums match.","Cut over, keep rollback ready."],
 "Migration-la verify pannama cutover panna koodadhu."),
m19l4:V("cost",["Capacity math","FinOps bill","SLO alerts","Build vs buy"],
 ["Capacity math before buying hardware.","FinOps: every rupee of cloud accounted.","Data SLOs alert on freshness/quality.","Build vs buy scored honestly."],
 "Architect kanakku poda theriyanum."),
m20l1:V("flow",["UPI request","Ledger write","Shard by account","Reconcile"],
 ["UPI-scale: crores of payments daily.","Ledger entries are append-only, idempotent.","Shard by account to spread writes.","Nightly reconciliation proves totals."],
 "UPI scale-na ledger + shard + reconcile."),
m20l2:V("stream",["Inventory event","Global stock","Fraud signal","Block in ms"],
 ["Inventory events stream from every store.","Global stock view updates in seconds.","Fraud signals scored in real time.","Suspicious payment blocked in milliseconds."],
 "Live data dhaan fraud-a pudikkum."),
m20l3:V("failover",["Region down","Hot partition","Poison message","Fix permanently"],
 ["Drill: a whole region goes down.","Drill: one partition gets all the traffic.","Drill: one bad message blocks the queue.","Each drill ends with a permanent fix."],
 "Failure varum munnaadiye practice pannu."),
m20l4:V("insert",["Clarify","Estimate","Design","Trade-offs"],
 ["Interview: clarify requirements first.","Estimate scale with real numbers.","Design layers step by step.","State trade-offs like an architect."],
 "Interview-la structure dhaan marks.")
});

/* ============ MODULE SCENARIOS + ANALOGIES (20/20) ============
   S(title, type, labels, steps[[caption,tanglish]...], analogy{kind,title,text,tang}) */
const S=(title,type,labels,steps,analogy)=>({title,type,labels,steps:steps.map(s=>({c:s[0],tang:s[1]})),analogy});
window.ZDA_SCENARIOS={
m1:S("One token booking, full journey","queue",["Customer","Token","Kitchen","Table","Bill"],
 [["Customer books a token from office.","Office-la irundhe token book pannuvaanga."],
  ["Token row is stored; queue updates live.","Token save aagi queue live-a maarum."],
  ["Kitchen sees orders in sequence.","Kitchen order order-a paakkum."],
  ["Table frees — next token is called.","Table free aana adutha token koopidum."],
  ["Bill settles; data becomes history for reports.","Bill mudinja data report-ku history aagum."]],
 {kind:"queue",title:"Restaurant token queue",text:"Data is like customers in a queue: each event takes a token, waits its turn, gets served, and leaves a record.",tang:"Queue-la nikkura customer maadhiri dhaan data — token, turn, service, record."}),
m2:S("Data arriving from everywhere","flow",["App","API","Sensor","Files","Raw zone"],
 [["App users create events all day.","App use panna panna data varum."],
  ["Partner APIs push orders in.","Partner system API vazhiya anuppum."],
  ["Sensors stream readings every second.","Sensor ovvoru second-um reading anuppum."],
  ["Files land as nightly dumps.","Night file dump-a varum."],
  ["Everything lands raw first — replay anytime.","Ellame raw-a land aagum, marupadiyum process pannalam."]],
 {kind:"post",title:"Post office",text:"Letters arrive by many routes — hand, van, train. The post office first collects everything, then sorts. Ingestion is that collection desk.",tang:"Post office maadhiri — mudhal collect, aprom sort."}),
m3:S("Choosing the right home for data","decision",["Transactions","Analytics","Hot reads","Big files"],
 [["Money moves need a relational DB.","Panam transaction-ku relational DB."],
  ["Reports need a warehouse.","Report-ku warehouse."],
  ["Hot reads need a cache.","Adikkadi padikkuradhu cache-la."],
  ["Huge files go to object storage.","Periya file object storage-la."],
  ["Wrong home = slow + costly every day.","Thappaana idam na daily kashtam."]],
 {kind:"shelves",title:"Warehouse shelves",text:"Heavy boxes low, fast-moving items near the door, archives at the back. Storage choice is shelf placement for data.",tang:"Shelf-la porul vekkura maadhiri dhaan storage choice."}),
m4:S("From messy sheet to clean tables","normalize",["Messy sheet","Customers","Orders","Products","Clean links"],
 [["One sheet repeats customer details 100 times.","Ore sheet-la customer details thirumba thirumba."],
  ["Customers get their own table.","Customer-ku thani table."],
  ["Orders link by customer key.","Order key vachu link aagum."],
  ["Products get their own table too.","Product-kum thani table."],
  ["Change once, correct everywhere.","Ore idathula maathina ellame correct."]],
 {kind:"book",title:"Library catalogue",text:"A library does not write the author's life story on every book. One catalogue card per author, books point to it — that is normalisation.",tang:"Library catalogue maadhiri — author card ore idam."}),
m5:S("Inside the database engine","wal",["Write arrives","WAL first","Page updated","Crash!","Replay log"],
 [["A write arrives at the engine.","Write engine kitta varum."],
  ["It is logged in WAL before anything else.","Mudhal WAL log-la ezhudhum."],
  ["Then the data page in RAM updates.","Aprom RAM page update aagum."],
  ["Power cut — RAM is gone.","Current pona RAM data poachu."],
  ["Restart replays WAL — nothing lost.","Restart-la log replay panni recover pannum."]],
 {kind:"book",title:"Bank passbook",text:"The bank writes every transaction in the passbook log first. Even if the computer crashes, the log rebuilds the balance.",tang:"Passbook entry dhaan WAL — crash vandhaalum balance varum."}),
m6:S("Birth of a row: the insert path","insert",["Validate","Constraints","WAL + Index","Commit","Replica copy"],
 [["Input is validated at the door.","Input door-laye check aagum."],
  ["Constraints reject bad rows.","Constraints thappaana row-a thadukkum."],
  ["WAL append + every index updated.","Log + index rendu update aagum."],
  ["Commit makes it permanent.","Commit panna permanent."],
  ["Replicas receive the new row.","Copy ellathukum row pogum."]],
 {kind:"kitchen",title:"Kitchen order ticket",text:"A good kitchen checks the ticket (valid dish? table number?) before cooking. Insert checks are that ticket check.",tang:"Kitchen ticket check maadhiri dhaan insert validation."}),
m7:S("Finding one row among crores","btree",["Root","Branch","Leaf","Exact row","Milliseconds"],
 [["Search starts at the B-tree root.","Search root-la start aagum."],
  ["Each level halves the search space.","Ovvoru level-um thedal kuraiyum."],
  ["Leaf points to the exact row.","Leaf exact row-a kaattum."],
  ["Row found without scanning others.","Matha row ellam paakkama kandupudikkum."],
  ["Crores of rows, milliseconds answer.","Crore row irundhaalum millisecond answer."]],
 {kind:"library",title:"Book index page",text:"You never read a 1000-page book to find one topic — the index page sends you straight there. A DB index is that page.",tang:"Book index page maadhiri dhaan DB index."}),
m8:S("How a query finds its plan","optimizer",["SQL","Parser","Optimizer","Executor","Result"],
 [["SQL text arrives.","SQL varum."],
  ["Parser checks it makes sense.","Parser sariya nu paakkum."],
  ["Optimizer compares plan costs.","Optimizer endha plan cheap nu paakkum."],
  ["Executor runs the winning plan.","Best plan execute aagum."],
  ["Result rows return to the app.","Result app-ku pogum."]],
 {kind:"traffic",title:"Traffic route choice",text:"Google Maps compares routes by time and picks the fastest. The optimizer does the same for query routes.",tang:"Maps route choose pandra maadhiri optimizer plan choose pannum."}),
m9:S("The data conveyor belt","etl",["Extract","Clean","Transform","Quality gate","Warehouse"],
 [["Extract pulls data from sources.","Source-la irundhu data edukkkum."],
  ["Cleaning fixes formats and duplicates.","Clean panni sari pannum."],
  ["Transform shapes it for reports.","Report-ku etha shape maarum."],
  ["Quality gate rejects bad rows.","Quality gate thappu row-a niruthum."],
  ["Clean data lands in the warehouse.","Clean data warehouse-la land aagum."]],
 {kind:"conveyor",title:"Factory conveyor",text:"Raw material rides the belt, gets washed, shaped, inspected, packed. A pipeline is a conveyor for data.",tang:"Factory belt maadhiri dhaan pipeline."}),
m10:S("When the primary server falls","failover",["Primary","Replica sync","Crash!","Promote","Traffic back"],
 [["Primary serves all traffic.","Primary ellame handle pannum."],
  ["Replica copies every change live.","Replica live-a copy pannum."],
  ["Primary crashes at peak hour.","Peak time-la primary crash."],
  ["Replica is promoted to primary.","Replica primary aagum."],
  ["Users barely notice — that is HA.","User-ku theriyave theriyadhu — adhu HA."]],
 {kind:"tank",title:"Water tank + backup tank",text:"When the main tank empties, the backup tank feeds the house. Replication is a backup tank that is always full.",tang:"Backup water tank maadhiri dhaan replica."}),
m11:S("Guarding personal data","shield",["PII arrives","Classify","Mask + encrypt","Role access","Audit"],
 [["Personal data arrives: name, phone.","Personal data varum."],
  ["It is classified as sensitive.","Sensitive nu mark pannuvom."],
  ["Masked for viewers, encrypted at rest.","Paakkuravangaluku mask, store-la encrypt."],
  ["Only right roles can access.","Sariyaana role mattum access."],
  ["Every access is audited.","Ovvoru access-um record aagum."]],
 {kind:"vault",title:"Bank locker",text:"Valuables go in a locker, only key-holders enter, and the register records every visit. Governance is that register + locker.",tang:"Bank locker + register maadhiri dhaan governance."}),
m12:S("Building on cloud layers","layers",["Ingest","Storage","Compute","Serve","Cost watch"],
 [["Ingest layer receives batch + streams.","Ingest layer data vaangum."],
  ["Storage layer holds lake + warehouse.","Storage layer data veikkum."],
  ["Compute scales up only when needed.","Thevai padum bodhu mattum compute."],
  ["Serve layer feeds apps and BI.","Serve layer app-kum report-kum."],
  ["Cost watch keeps the bill honest.","Bill-a watch pannite irukkanum."]],
 {kind:"building",title:"Apartment building",text:"Foundation, floors, plumbing, lift — each layer has one job. Cloud architecture layers work the same way.",tang:"Building layer maadhiri dhaan cloud architecture."}),
m13:S("Data turning into money","value",["Good data","Insight","Decision","Revenue","Repeat"],
 [["Clean, fresh data is collected.","Clean fresh data collect aagum."],
  ["Insight: Friday biryani demand doubles.","Friday biryani demand double nu theriyum."],
  ["Decision: stock more, staff more.","Adhukku etha maadhiri stock + staff."],
  ["Revenue rises, waste falls.","Revenue yerum, waste kuraiyum."],
  ["The loop repeats every week.","Ovvoru vaaramum indha loop."]],
 {kind:"restaurant",title:"Smart restaurant owner",text:"The owner who knows Friday demand never runs out of biryani. Data gives that owner-memory to the whole business.",tang:"Friday demand theriyura owner dhaan data use pandravar."}),
m14:S("Four roles, one system","roles",["Architect designs","Engineer builds","DBA operates","Analyst answers"],
 [["Architect designs the blueprint.","Architect blueprint design pannuvar."],
  ["Data Engineer builds pipelines.","Engineer pipeline kattuvaar."],
  ["DBA keeps databases alive.","DBA database-a paathukkuvaar."],
  ["Analyst answers business questions.","Analyst business kelvi-ku badhil."],
  ["Together they ship one system.","Serndhu dhaan system varum."]],
 {kind:"building",title:"Building a house",text:"Architect draws, contractor builds, caretaker maintains, family lives. Data roles map the same way.",tang:"Veedu kattura team maadhiri dhaan data team."}),
m15:S("Designing under interview pressure","insert",["Clarify","Estimate scale","Design layers","Failure plan","Trade-offs"],
 [["Clarify what the system must do.","Enna venum nu clear pannu."],
  ["Estimate users, rows, peak load.","Scale kanakku podu."],
  ["Design storage, model, indexes.","Storage, model, index design."],
  ["Plan for failure before it happens.","Failure plan munnaadiye."],
  ["State trade-offs honestly.","Trade-off-a honest-a sollu."]],
 {kind:"blueprint",title:"Blueprint before bricks",text:"Nobody builds a mall without a blueprint review. Capstones are blueprint reviews for data systems.",tang:"Blueprint review maadhiri dhaan capstone."}),
m16:S("When the network splits","cap",["Nodes talking","Partition!","CP choice","AP choice","Heal + merge"],
 [["Nodes replicate happily.","Node ellam sync-la irukkum."],
  ["Network partition splits them.","Network pirinjidum."],
  ["CP: refuse writes, stay correct.","CP: write niruthum, correct-a irukkum."],
  ["AP: accept writes, merge later.","AP: write vaangum, aprom merge."],
  ["Partition heals — conflicts resolved.","Network sari aana conflict solve."]],
 {kind:"traffic",title:"Two traffic islands",text:"A bridge closes between two islands. Either stop traffic (consistent) or let both sides run and reconcile later (available).",tang:"Bridge close aana traffic niruthuradha, illa rendu side-um oduradha?"}),
m17:S("Two engines, two personalities","lsm",["Write burst","Memtable fills","Flush","Compaction","Fast reads?"],
 [["Write burst hits the LSM engine.","Write burst varum."],
  ["Memtable absorbs it in RAM.","RAM memtable vaangikkum."],
  ["Flush writes an SSTable file.","File-a flush aagum."],
  ["Compaction merges files quietly.","Background-la merge nadakkum."],
  ["B-tree reads faster; LSM writes faster.","B-tree read speed, LSM write speed."]],
 {kind:"shelves",title:"Desk vs filing cabinet",text:"LSM throws papers on the desk fast and files later (compaction). B-tree files each paper in place immediately.",tang:"Desk-la pottu aprom file pandradhu LSM; udane file pandradhu B-tree."}),
m18:S("Live platform: lakehouse + streams","stream",["Events","Kafka","Lakehouse","Snapshot","AI search"],
 [["Events stream from every app.","Event ellam live-a varum."],
  ["Kafka carries them reliably.","Kafka nambikkaiya kondu pogum."],
  ["Lakehouse stores with table rules.","Lakehouse table rules-oda store."],
  ["Snapshots give time travel.","Snapshot time travel kodukkum."],
  ["Vector search powers AI answers.","Vector search AI answer kodukkum."]],
 {kind:"conveyor",title:"Airport baggage system",text:"Bags stream on belts, get sorted, tracked, and stored — modern data platform is baggage handling for events.",tang:"Airport baggage belt maadhiri dhaan modern platform."}),
m19:S("Decisions an architect must defend","decision",["Options","Cost math","Risk","ADR","Review"],
 [["List real options, not one favourite.","Options ellame list pannu."],
  ["Do the cost math with numbers.","Numbers-oda cost kanakku."],
  ["Name the risks honestly.","Risk-a honest-a sollu."],
  ["Record decision in an ADR.","Decision-a ADR-la ezhudhu."],
  ["Review when facts change.","Facts maarina review pannu."]],
 {kind:"blueprint",title:"Choosing a house plot",text:"Price, water, road, future growth — you weigh all, then commit. Architect decisions weigh the same way.",tang:"Plot vaangura maadhiri dhaan architect decision."}),
m20:S("UPI-scale design in five moves","flow",["Payment","Ledger","Shard","Fraud check","Reconcile"],
 [["Crores of payments arrive daily.","Daily crore payment varum."],
  ["Ledger appends every entry safely.","Ledger entry safe-a save."],
  ["Sharding spreads the write load.","Shard write load-a pirikkum."],
  ["Fraud checks run in milliseconds.","Fraud check millisecond-la."],
  ["Reconciliation proves every rupee.","Reconcile ovvoru rupee-um prove pannum."]],
 {kind:"vault",title:"Reserve bank vault",text:"At UPI scale, every rupee is counted twice and proven nightly — like a vault audit that never sleeps.",tang:"Vault audit maadhiri dhaan UPI reconciliation."})
};
})();

/* ============ SVG SCENE BUILDERS + PLAYER + VOICE ============ */
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const T=(s,n)=>{s=String(s||"");return s.length>(n||16)?s.slice(0,(n||16)-1)+"…":s};
/* primitives; data-s = step at which element lights up */
const box=(x,y,w,h,label,step,cls)=>`<g data-s="${step}" class="vz-el ${cls||""}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="vz-box"/><text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" class="vz-t">${esc(T(label,Math.max(8,Math.floor(w/7.2))))}</text></g>`;
const circ=(x,y,r,label,step,cls)=>`<g data-s="${step}" class="vz-el ${cls||""}"><circle cx="${x}" cy="${y}" r="${r}" class="vz-circ"/><text x="${x}" y="${y+4}" text-anchor="middle" class="vz-t sm">${esc(T(label,10))}</text></g>`;
const arr=(x1,y1,x2,y2,step)=>`<line data-s="${step}" class="vz-el vz-arr" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#vzArrow)"/>`;
const lbl=(x,y,text,step,cls)=>`<text data-s="${step}" class="vz-el vz-t ${cls||""}" x="${x}" y="${y}" text-anchor="middle">${esc(T(text,26))}</text>`;
const DEFS=`<defs><marker id="vzArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="vz-arrowhead"/></marker></defs>`;
function grid(x,y,cols,rows,cw,ch,heads,step0,hlCol){
 let s="";
 heads.forEach((h,c)=>{s+=`<g data-s="${step0}" class="vz-el"><rect x="${x+c*cw}" y="${y}" width="${cw-3}" height="${ch}" rx="5" class="vz-head${hlCol===c?" hl":""}"/><text x="${x+c*cw+(cw-3)/2}" y="${y+ch/2+4}" text-anchor="middle" class="vz-t sm">${esc(T(h,11))}</text></g>`});
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  s+=`<rect data-s="${Math.min(step0+1+r,5)}" class="vz-el vz-cell${hlCol===c?" hl":""}" x="${x+c*cw}" y="${y+(r+1)*(ch+3)}" width="${cw-3}" height="${ch}" rx="5"/>`;
 }
 return s;
}
const BUILDERS={
flow(L){const n=Math.min(L.length,5),w=360/n;let s="";
 L.slice(0,n).forEach((t,i)=>{s+=box(6+i*w,66,w-14,46,t,i+1);if(i<n-1)s+=arr(6+i*w+w-13,89,6+(i+1)*w-1,89,i+1)});
 s+=`<circle class="vz-packet" data-packet="${n}" cx="${6+(w-14)/2}" cy="52" r="7"/>`;
 s+=lbl(180,150,"data packet moves →",1,"muted");return s},
queue(L){let s=box(252,58,96,64,L[3]||"Counter",3,"gold");
 [0,1,2].forEach(i=>{s+=circ(52+i*62,90,24,"T"+(41+i),i+1,i===1?"gold":"");if(i<2)s+=arr(78+i*62,90,102+i*62,90,i+1)});
 s+=arr(202,90,248,90,3);s+=lbl(180,160,(L[0]||"Customer")+" → "+(L[4]||"served"),4,"muted");
 s+=box(252,132,96,34,L[4]||"Done",5);return s},
decision(L){let s=circ(70,90,30,"Choose?",1,"gold");
 s+=arr(102,78,150,44,2)+arr(102,102,150,136,3);
 s+=box(152,22,150,42,L[0],2)+box(152,116,150,42,L[2]||L[1],3);
 s+=lbl(228,88,L[1]||"",4,"muted");s+=lbl(228,106,L[3]||"",5,"gold-t");return s},
freshness(L){let s="";const hs=[118,88,54,26];
 L.slice(0,4).forEach((t,i)=>{s+=`<rect data-s="${i+1}" class="vz-el vz-bar${i===0?" gold":""}" x="${36+i*84}" y="${140-hs[i]}" width="56" height="${hs[i]}" rx="7"/>`;
  s+=lbl(64+i*84,162,t,i+1,"sm")});
 s+=lbl(180,20,"fresher = taller",1,"muted");return s},
cdc(L){let s=box(14,64,84,52,L[0],1);
 s+=arr(100,90,132,90,2);s+=box(134,64,84,52,L[1],2,"gold");
 s+=arr(220,90,252,90,3);
 [0,1,2].forEach(i=>s+=circ(272+i*30,90,11,"Δ",3));
 s+=box(252,126,96,38,L[3]||L[2],4);s+=arr(300,104,300,122,4);return s},
stream(L){let s=box(12,64,80,52,L[0],1);
 s+=`<rect x="118" y="74" width="124" height="32" rx="16" class="vz-pipe"/>`;
 [0,1,2,3].forEach(i=>s+=`<circle data-s="${Math.min(2+i,5)}" class="vz-el vz-dot" cx="${140+i*30}" cy="90" r="8"/>`);
 s+=box(268,64,80,52,L[3]||L[2],4,"gold");s+=lbl(180,140,L[1]+"  ·  "+(L[2]||""),2,"muted");return s},
layers(L){let s="";const cols=["","teal","gold",""];
 L.slice(0,4).forEach((t,i)=>{s+=box(60+i*16,128-i*32,240-i*32,28,t,i+1,cols[i])});
 s+=lbl(180,24,"each layer, one job",4,"muted");return s},
table(L){return grid(28,34,4,4,78,26,L.slice(0,4),1,1)+lbl(180,172,"rows × columns — highlighted column matters",3,"muted")},
er(L){let s=box(16,30,104,44,L[0],1)+box(238,30,104,44,L[1],2)+box(16,118,104,44,L[2],3)+box(238,118,104,44,L[3]||"",4);
 s+=arr(122,52,234,52,2)+arr(68,76,68,114,3)+arr(290,76,290,114,4)+arr(122,140,234,140,4);
 s+=lbl(180,96,"PK → FK links",3,"gold-t");return s},
normalize(L){let s=grid(14,44,3,4,52,22,["name","order","item"],1,-1);
 s+=arr(178,90,206,90,2);
 s+=box(210,18,132,36,L[1],2)+box(210,72,132,36,L[2],3)+box(210,126,132,36,L[3]||"No repeats",4,"gold");return s},
star(L){let s=circ(180,92,38,L[0],1,"gold");
 const pos=[[62,38],[298,38],[62,148],[298,148]];
 pos.forEach((p,i)=>{if(L[i+1]){s+=box(p[0]-52,p[1]-19,104,38,L[i+1],i+2);s+=arr(p[0]+(p[0]<180?54:-54),p[1],180+(p[0]<180?-40:40),92,i+2)}});
 return s},
wal(L){let s=box(16,58,88,58,L[0],1);
 for(let i=0;i<4;i++)s+=`<g data-s="${Math.min(2+i,5)}" class="vz-el"><rect x="140" y="${30+i*34}" width="120" height="26" rx="6" class="vz-log"/><text x="200" y="${47+i*34}" text-anchor="middle" class="vz-t sm">log entry ${i+1}</text></g>`;
 s+=arr(106,87,136,80,2);s+=box(278,58,70,58,L[2]||"DB",4,"gold");s+=arr(262,80,274,84,4);return s},
insert(L){let s="";
 L.slice(0,4).forEach((t,i)=>{s+=box(70,14+i*42,190,34,t,i+1,i===3?"gold":"");
  s+=`<text data-s="${i+1}" class="vz-el vz-t gold-t" x="282" y="${37+i*42}">✓</text>`;
  if(i<3)s+=arr(165,50+i*42,165,54+i*42,i+1)});
 return s},
lock(L){let s=box(16,34,110,46,L[0],1)+box(16,112,110,46,L[1],2);
 s+=`<rect x="196" y="52" width="52" height="76" rx="8" class="vz-door"/><circle cx="236" cy="92" r="5" class="vz-dot"/>`;
 s+=lbl(222,40,"row lock",1,"muted");s+=arr(128,57,192,72,1);
 s+=`<text data-s="2" class="vz-el vz-t gold-t" x="152" y="140">waiting…</text>`;
 s+=box(268,64,80,52,L[3]||L[2],4);s+=arr(250,90,264,90,3);return s},
btree(L){let s=box(138,12,84,34,L[0]||"Root",1,"gold");
 s+=box(52,72,84,34,L[1]||"Branch",2)+box(224,72,84,34,"Branch",2);
 s+=arr(162,48,110,68,2)+arr(198,48,248,68,2);
 [0,1,2,3].forEach(i=>{s+=box(14+i*88,132,76,34,i===1?(L[3]||"Row found"):"leaf",i===1?4:3,i===1?"gold":"");
  s+=arr(80+Math.floor(i/2)*172,108,48+i*88,128,3)});
 s+=lbl(180,182,"4 steps, not 4 crore scans",5,"muted");return s},
race(L){let s=lbl(90,36,L[0],1,"gold-t")+lbl(90,96,L[1],2,"muted");
 s+=`<rect data-s="1" class="vz-el vz-bar gold vz-grow" x="24" y="46" width="90" height="22" rx="7"/>`;
 s+=`<rect data-s="2" class="vz-el vz-bar vz-grow" x="24" y="106" width="312" height="22" rx="7"/>`;
 s+=lbl(180,162,(L[2]||"")+"  ·  "+(L[3]||""),4,"sm");return s},
join(L){let s=grid(16,40,2,4,64,24,[L[0],"key"],1,1)+grid(216,40,2,4,64,24,["key",L[1]],2,0);
 [0,1,2].forEach(i=>s+=arr(150,86+i*27,212,86+i*27,3+i>5?5:3+i));
 s+=lbl(180,178,L[3]||"matched on key",5,"gold-t");return s},
optimizer(L){let s=box(128,10,104,32,"Result",4,"gold");
 s+=box(52,66,104,32,L[1]||"Join",3)+box(204,66,104,32,"Scan",3);
 s+=box(52,122,104,32,L[0]||"Index scan",2)+box(204,122,104,32,L[2]||"Filter",2);
 s+=arr(150,66,168,44,3)+arr(230,66,196,44,3)+arr(104,122,104,100,2)+arr(256,122,256,100,2);
 s+=lbl(180,176,"cheapest plan wins",5,"muted");return s},
shard(L){let s=box(128,10,104,36,L[0]||"Router",1,"gold");
 [0,1,2].forEach(i=>{const x=24+i*116;s+=box(x,104,96,52,L[i+1]||("Shard "+(i+1)),i+2);
  s+=arr(180,48,x+48,100,i+2);s+=circ(x+48,82,9,"",i+2)});
 s+=lbl(180,178,L[4]||"load spread evenly",5,"muted");return s},
etl(L){let s=`<line x1="14" y1="128" x2="346" y2="128" class="vz-belt"/>`;
 [0,1,2,3].forEach(i=>{s+=`<circle cx="${50+i*86}" cy="140" r="10" class="vz-wheel"/>`;
  s+=box(16+i*86,72,72,44,L[i]||"",i+1,i===3?"gold":"");
  if(i<3)s+=arr(90+i*86,94,100+i*86,94,i+1)});
 s+=lbl(180,34,"raw → clean → ready",2,"muted");return s},
replica(L){let s=box(16,64,92,56,L[0]||"Primary",1,"gold");
 [0,1,2].forEach(i=>{const y=22+i*58;s+=box(238,y,104,42,L[i+1]||("Replica "+(i+1)),i+2);
  s+=arr(110,92,234,y+21,i+2);s+=`<text data-s="${i+2}" class="vz-el vz-t gold-t" x="172" y="${y+16}">sync ✓</text>`});
 return s},
failover(L){let s=box(16,64,100,56,L[0]||"Primary",1);
 s+=`<g data-s="3" class="vz-el"><line x1="24" y1="70" x2="108" y2="114" class="vz-x"/><line x1="108" y1="70" x2="24" y2="114" class="vz-x"/></g>`;
 s+=box(238,64,106,56,L[1]||"Replica",2,"gold");s+=arr(118,92,234,92,2);
 s+=`<text data-s="4" class="vz-el vz-t gold-t" x="291" y="50">★ new primary</text>`;
 s+=lbl(180,162,L[3]||"traffic moves, users continue",5,"muted");return s},
backup(L){let s=`<line x1="24" y1="96" x2="336" y2="96" class="vz-belt"/>`;
 L.slice(0,4).forEach((t,i)=>{const x=48+i*88;s+=circ(x,96,15,"",i+1,i===3?"gold":"");s+=lbl(x,i%2?140:62,t,i+1,"sm")});
 s+=`<path data-s="4" class="vz-el vz-arr" d="M312 78 Q 220 30 140 78" fill="none" marker-end="url(#vzArrow)"/>`;
 s+=lbl(226,30,"restore back in time",4,"gold-t");return s},
shield(L){let s=`<path d="M180 16 L252 40 V96 Q252 148 180 172 Q108 148 108 96 V40 Z" class="vz-shield"/>`;
 s+=`<path data-s="2" class="vz-el" d="M180 38 L230 54 V94 Q230 132 180 150 Q130 132 130 94 V54 Z" fill="none" class="vz-shield-in"/>`;
 s+=`<text data-s="3" class="vz-el vz-t gold-t" x="180" y="98" text-anchor="middle">✓ protected</text>`;
 s+=lbl(180,190,(L[0]||"")+" → "+(L[3]||L[2]||""),4,"sm");return s},
maplineage(L){const pos=[[52,92],[140,44],[228,92],[316,44]];
 let s="";pos.forEach((p,i)=>{if(L[i])s+=circ(p[0],p[1],30,L[i],i+1,i===3?"gold":"");
  if(i<3)s+=arr(p[0]+28,p[1],pos[i+1][0]-28,pos[i+1][1],i+2)});
 s+=lbl(180,162,"trace: where did this number come from?",4,"muted");return s},
cost(L){let s="";const hs=[36,66,104,140];
 L.slice(0,4).forEach((t,i)=>{s+=`<rect data-s="${i+1}" class="vz-el vz-bar${i>=2?" gold":""}" x="${36+i*84}" y="${146-hs[i]}" width="56" height="${hs[i]}" rx="7"/>`;
  s+=lbl(64+i*84,168,t,i+1,"sm")});
 s+=lbl(180,18,"watch the tall bars",3,"muted");return s},
cap(L){let s=`<polygon points="180,26 84,152 276,152" class="vz-tri"/>`;
 s+=circ(180,26,24,"C",2,"gold")+circ(84,152,24,"A",3,"gold")+circ(276,152,24,"P",1);
 s+=lbl(180,104,"partition?",1,"muted");
 s+=`<text data-s="4" class="vz-el vz-t gold-t" x="180" y="128" text-anchor="middle">choose C or A</text>`;
 s+=lbl(180,190,L[3]||"",5,"sm");return s},
lsm(L){let s=box(16,30,92,44,L[0]||"Memtable",1,"gold");
 s+=arr(110,52,142,52,2);
 [0,1,2].forEach(i=>s+=box(146,16+i*40,86,32,"SSTable "+(i+1),2));
 s+=arr(234,76,262,76,3);s+=box(264,52,82,48,L[3]||"Merged",4,"teal");
 s+=lbl(180,162,"many small files → one merged file",4,"muted");return s},
columnar(L){let s=grid(58,30,4,4,62,26,["id","city","amount","date"],1,2);
 s+=`<text data-s="3" class="vz-el vz-t gold-t" x="180" y="178" text-anchor="middle">scan only “amount” column — skip the rest</text>`;
 return s},
saga(L){let s="";
 L.slice(0,4).forEach((t,i)=>{s+=box(10+i*88,52,78,44,t,i+1,i===3?"":"teal");
  if(i<3)s+=arr(90+i*88,74,96+i*88,74,i+1)});
 s+=`<path data-s="4" class="vz-el vz-arr" d="M320 112 Q 180 156 44 112" fill="none" marker-end="url(#vzArrow)"/>`;
 s+=lbl(180,166,"fail → compensate backwards",4,"gold-t");return s},
tenant(L){let s="";
 [0,1,2].forEach(i=>{const x=34+i*112;
  s+=`<g data-s="${i+1}" class="vz-el"><rect x="${x}" y="34" width="84" height="118" rx="8" class="vz-box"/>`+
   [0,1,2].map(r=>[0,1].map(c=>`<rect x="${x+14+c*34}" y="${52+r*32}" width="22" height="20" rx="4" class="vz-cell${r===i?" hl":""}"/>`).join("")).join("")+
   `<text x="${x+42}" y="170" text-anchor="middle" class="vz-t sm">${esc(T(L[i]||"",12))}</text></g>`});
 s+=lbl(180,192,L[3]||"one system, many customers",4,"muted");return s},
roles(L){let s="";
 L.slice(0,4).forEach((t,i)=>{const x=48+i*88;
  s+=circ(x,58,17,"",i+1,i===2?"gold":"");
  s+=`<path data-s="${i+1}" class="vz-el vz-body" d="M${x-20} 118 Q ${x} 82 ${x+20} 118 Z"/>`;
  s+=lbl(x,142,t,i+1,"sm");if(i<3)s+=arr(x+24,96,x+62,96,i+1)});
 s+=lbl(180,172,"handoff → handoff → handoff",4,"muted");return s},
value(L){let s=`<line x1="30" y1="152" x2="336" y2="152" class="vz-belt"/><line x1="30" y1="152" x2="30" y2="24" class="vz-belt"/>`;
 const pts=[[60,128],[140,102],[220,66],[308,34]];
 s+=`<polyline data-s="2" class="vz-el vz-line" points="${pts.map(p=>p.join(",")).join(" ")}" fill="none"/>`;
 pts.forEach((p,i)=>{s+=circ(p[0],p[1],8,"",i+1,"gold");s+=lbl(p[0],172,L[i]||"",i+1,"sm")});
 return s},
cache(L){let s=box(12,64,76,52,L[0]||"App",1);
 s+=box(142,30,84,44,"Cache",2,"gold");s+=box(142,112,84,44,L[3]||"Database",3);
 s+=arr(90,80,138,56,2)+arr(90,104,138,128,3);
 s+=`<text data-s="2" class="vz-el vz-t gold-t" x="262" y="56">HIT = fast ✓</text>`;
 s+=`<text data-s="3" class="vz-el vz-t" x="262" y="138">MISS = go to DB</text>`;return s}
};
BUILDERS.default=BUILDERS.flow;

/* analogy mini-scenes (clean flat SVG, elegant) */
function analogySVG(kind){
 const base={
 queue:`<circle cx="34" cy="52" r="13" class="vz-circ gold"/><circle cx="76" cy="52" r="13" class="vz-circ"/><circle cx="118" cy="52" r="13" class="vz-circ"/><rect x="152" y="26" width="52" height="52" rx="9" class="vz-box gold"/><text x="178" y="58" text-anchor="middle" class="vz-t sm">42</text>`,
 post:`<rect x="26" y="30" width="86" height="54" rx="8" class="vz-box"/><path d="M26 38 L69 66 L112 38" fill="none" class="vz-arr"/><rect x="140" y="18" width="58" height="72" rx="8" class="vz-box gold"/><line x1="150" y1="42" x2="188" y2="42" class="vz-belt"/>`,
 shelves:`${[0,1,2].map(r=>`<line x1="22" y1="${40+r*30}" x2="204" y2="${40+r*30}" class="vz-belt"/>`+[0,1,2,3].map(c=>`<rect x="${34+c*44}" y="${18+r*30}" width="30" height="20" rx="4" class="vz-cell${(r+c)%3===0?" hl":""}"/>`).join("")).join("")}`,
 book:`<path d="M112 22 Q76 8 34 22 V88 Q76 74 112 88 Q148 74 190 88 V22 Q148 8 112 22Z" class="vz-box"/><line x1="112" y1="22" x2="112" y2="88" class="vz-belt"/><line x1="48" y1="40" x2="98" y2="34" class="vz-belt"/><line x1="126" y1="34" x2="176" y2="40" class="vz-belt"/>`,
 library:`${[0,1,2,3,4,5].map(i=>`<rect x="${30+i*28}" y="${22+(i%2)*8}" width="20" height="${62-(i%2)*8}" rx="4" class="vz-cell${i===3?" hl":""}"/>`).join("")}<line x1="20" y1="92" x2="206" y2="92" class="vz-belt"/>`,
 kitchen:`<rect x="30" y="16" width="70" height="78" rx="8" class="vz-box"/><line x1="42" y1="36" x2="88" y2="36" class="vz-belt"/><line x1="42" y1="52" x2="88" y2="52" class="vz-belt"/><path d="M128 78 Q128 44 164 44 Q200 44 200 78Z" class="vz-box gold"/><line x1="120" y1="84" x2="208" y2="84" class="vz-belt"/><circle cx="164" cy="38" r="6" class="vz-dot"/>`,
 traffic:`<rect x="92" y="8" width="42" height="92" rx="12" class="vz-box"/><circle cx="113" cy="28" r="11" class="vz-light red"/><circle cx="113" cy="54" r="11" class="vz-light amber"/><circle cx="113" cy="80" r="11" class="vz-light green"/>`,
 conveyor:`<line x1="16" y1="74" x2="210" y2="74" class="vz-belt"/>${[0,1,2].map(i=>`<circle cx="${52+i*62}" cy="88" r="11" class="vz-wheel"/><rect x="${30+i*62}" y="38" width="44" height="32" rx="7" class="vz-cell${i===2?" hl":""}"/>`).join("")}`,
 tank:`<rect x="34" y="20" width="66" height="74" rx="10" class="vz-box"/><rect x="40" y="44" width="54" height="44" rx="7" class="vz-water"/><rect x="128" y="34" width="66" height="60" rx="10" class="vz-box gold"/><rect x="134" y="52" width="54" height="36" rx="7" class="vz-water"/><path d="M100 84 H128" class="vz-arr"/>`,
 vault:`<rect x="48" y="14" width="130" height="86" rx="14" class="vz-box"/><circle cx="113" cy="57" r="27" class="vz-circ gold"/><circle cx="113" cy="57" r="7" class="vz-dot"/><line x1="113" y1="34" x2="113" y2="80" class="vz-belt"/><line x1="90" y1="57" x2="136" y2="57" class="vz-belt"/>`,
 building:`<rect x="66" y="8" width="94" height="94" rx="9" class="vz-box"/>${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${80+c*28}" y="${22+r*26}" width="18" height="16" rx="3" class="vz-cell${(r+c)%2?" hl":""}"/>`).join("")).join("")}`,
 restaurant:`<path d="M52 74 Q52 34 112 34 Q172 34 172 74Z" class="vz-box gold"/><line x1="40" y1="82" x2="186" y2="82" class="vz-belt"/><circle cx="112" cy="26" r="7" class="vz-dot"/><path d="M86 22 Q92 12 86 4 M112 20 Q118 10 112 2 M138 22 Q144 12 138 4" fill="none" class="vz-steam"/>`,
 blueprint:`<rect x="28" y="14" width="170" height="82" rx="8" class="vz-blueprint"/><path d="M48 78 V36 H104 V60 H150 V36 H178" fill="none" class="vz-line light"/><circle cx="150" cy="60" r="10" fill="none" class="vz-line light"/>`
 };
 return `<svg viewBox="0 0 226 108" class="analogy-svg" role="img" aria-hidden="true">${DEFS}${base[kind]||base.book}</svg>`;
}

/* ============ PLAYER ============ */
const timers=new Map();
const reduced=()=>window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function playerHTML(o){
 /* o: {id,title,type,labels,steps:[{c,tang}],kind:'lesson'|'scenario'} */
 const steps=o.steps, n=steps.length;
 const svg=(BUILDERS[o.type]||BUILDERS.flow)(o.labels||[]);
 return `<section class="viz" data-viz="${esc(o.id)}" data-kind="${o.kind}" data-step="1" data-n="${n}">
  <div class="viz-head"><span class="viz-badge">▶ Watch the concept</span><b>${esc(o.title)}</b></div>
  <svg viewBox="0 0 360 196" class="viz-svg" role="img" aria-label="${esc(o.title)}">${DEFS}${svg}</svg>
  <div class="viz-cap"><span class="viz-stepnum">Step 1/${n}</span>
   <p class="viz-captext">${esc(steps[0].c)}</p>
   ${steps[0].tang?`<p class="viz-captang" data-tang>${esc(steps[0].tang)}</p>`:""}</div>
  <div class="viz-controls">
   <button class="viz-btn primary" data-act="play" onclick="ZDA_VIZ.play(this)">▶ Play</button>
   <button class="viz-btn" data-act="next" onclick="ZDA_VIZ.next(this)">Next step →</button>
   <button class="viz-btn" data-act="replay" onclick="ZDA_VIZ.replay(this)">↺ Replay</button>
   <button class="viz-btn listen" data-act="listen" onclick="ZDA_VOICE.listenVisual(this)">${speakerSVG()} Listen</button>
   <span class="viz-dots">${steps.map((_,i)=>`<i class="${i===0?"on":""}"></i>`).join("")}</span>
  </div>
  <script type="application/json" class="viz-data">${JSON.stringify(steps).replace(/</g,"\\u003c")}<\/script>
 </section>`;
}
function speakerSVG(){return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 9q2.4 3 0 6M18.6 6.6q4 5.4 0 10.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`}
function rootOf(el){return el.closest("[data-viz]")}
function stepsOf(root){try{return JSON.parse(root.querySelector(".viz-data").textContent)}catch(e){return[]}}
function applyStep(root,n){
 const steps=stepsOf(root),total=steps.length;
 n=Math.max(1,Math.min(n,total));root.dataset.step=n;
 root.querySelectorAll("[data-s]").forEach(e=>e.classList.toggle("on",+e.dataset.s<=n));
 const pkt=root.querySelector("[data-packet]");
 if(pkt){const total2=+pkt.dataset.packet||total;const w=360/total2;
  pkt.style.transform=`translateX(${(n-1)*w}px)`}
 const cap=steps[n-1]||{};
 root.querySelector(".viz-stepnum").textContent=`Step ${n}/${total}`;
 root.querySelector(".viz-captext").textContent=cap.c||"";
 const tang=root.querySelector(".viz-captang");
 if(tang)tang.textContent=cap.tang||"";
 root.querySelectorAll(".viz-dots i").forEach((d,i)=>d.classList.toggle("on",i===n-1));
 const playBtn=root.querySelector('[data-act="play"]');
 if(playBtn&&!timers.has(root))playBtn.innerHTML=n>=total?"↺ Play again":"▶ Play";
 return n;
}
function stopTimer(root){
 if(timers.has(root)){clearInterval(timers.get(root));timers.delete(root)}
 const b=root&&root.querySelector('[data-act="play"]');
 if(b)b.innerHTML=(+root.dataset.step>=+root.dataset.n)?"↺ Play again":"▶ Play";
}
const ZDA_VIZ={
 lessonHTML(lessonId,title){
  const v=(window.ZDA_LESSON_VISUALS||{})[lessonId];if(!v)return"";
  return playerHTML({id:"lesson-"+lessonId,title:title||"See it first",type:v.type,labels:v.labels,
   steps:v.steps.map(c=>({c,tang:""})).map((s,i)=>i===0?{c:s.c,tang:v.tang}:s),kind:"lesson"});
 },
 scenarioHTML(moduleId,moduleTitle){
  const sc=(window.ZDA_SCENARIOS||{})[moduleId];if(!sc)return"";
  return playerHTML({id:"scenario-"+moduleId,title:sc.title,type:sc.type,labels:sc.labels,steps:sc.steps,kind:"scenario"});
 },
 analogyHTML(moduleId){
  const sc=(window.ZDA_SCENARIOS||{})[moduleId];if(!sc||!sc.analogy)return"";
  const a=sc.analogy;
  return `<section class="analogy"><div class="analogy-art">${analogySVG(a.kind)}</div>
   <div class="analogy-txt"><span class="viz-badge soft">Real-life analogy</span>
   <h3>${esc(a.title)}</h3><p>${esc(a.text)}</p>
   <p class="tang" data-tang>${esc(a.tang)}</p></div></section>`;
 },
 init(scope){(scope||document).querySelectorAll("[data-viz]").forEach(r=>applyStep(r,1))},
 play(btn){
  const root=rootOf(btn);
  if(timers.has(root)){stopTimer(root);return}
  if(+root.dataset.step>=+root.dataset.n)applyStep(root,1);
  btn.innerHTML="❚❚ Pause";
  const iv=setInterval(()=>{
   const cur=+root.dataset.step;
   if(cur>=+root.dataset.n){stopTimer(root);return}
   applyStep(root,cur+1);
   if(+root.dataset.step>=+root.dataset.n)stopTimer(root);
  },reduced()?3400:2600);
  timers.set(root,iv);
 },
 next(btn){const root=rootOf(btn);stopTimer(root);
  const cur=+root.dataset.step;applyStep(root,cur>=+root.dataset.n?1:cur+1)},
 replay(btn){const root=rootOf(btn);stopTimer(root);applyStep(root,1);ZDA_VIZ.play(root.querySelector('[data-act="play"]'))},
 goTo(root,n){applyStep(root,n)},
 stopAll(){[...timers.keys()].forEach(stopTimer)},
 /* Ask answers: map topic/scenario to a lesson visual */
 topicHTML(topic){
  if(!topic)return"";
  const rel=(topic.lessons||[])[0];
  const map={cap:"m16l1",consistency:"m16l1",sharding:"m16l3","hot-partition":"m16l3",lsm:"m17l1",
   optimizer:"m17l4",lakehouse:"m18l1","exactly-once":"m18l2",cdc:"m18l3",vector:"m18l4",
   mesh:"m18l4","zero-downtime":"m19l2","multi-tenancy":"m19l2",cost:"m19l4",saga:"m18l3",
   indexing:"m7l1",composite:"m7l3",explain:"m7l4",join:"m8l2",partition:"m8l4",cach:"m8l4",
   replicat:"m10l1",backup:"m10l2",etl:"m9l1",quality:"m9l2",governance:"m11l1",cloud:"m12l3",
   roles:"m14l1",normaliz:"m4l2",star:"m4l3",dimensional:"m4l3",scd:"m4l4",pk:"m4l1",
   acid:"m5l3",mvcc:"m5l4",insert:"m6l3",upsert:"m6l4",batch:"m2l3",ingestion:"m2l2",
   relational:"m3l2",warehouse:"m3l3",oltp:"m3l4",journey:"m1l1"};
  const key=Object.keys(map).find(k=>(topic.id||"").includes(k)||(topic.title||"").toLowerCase().includes(k));
  const lessonId=key?map[key]:(rel?rel+"l1":null);
  if(!lessonId||!(window.ZDA_LESSON_VISUALS||{})[lessonId])return"";
  return `<div class="ask-viz">${ZDA_VIZ.lessonHTML(lessonId,"Watch the concept")}</div>`;
 }
};
window.ZDA_VIZ=ZDA_VIZ;
window.ZDA_speakerSVG=speakerSVG;

/* ============ VOICE NARRATION (speechSynthesis) ============ */
let VP={rate:1,lang:"en"};
try{Object.assign(VP,JSON.parse(localStorage.getItem("zda_voice")||"{}"))}catch(e){}
function saveVP(){try{localStorage.setItem("zda_voice",JSON.stringify(VP))}catch(e){}}
let queue=[],qIndex=0,speaking=false,paused=false,onEachCb=null,highlighted=null;
function pickVoice(lang){
 const vs=(window.speechSynthesis?speechSynthesis.getVoices():[])||[];
 if(!vs.length)return null;
 const want=lang==="ta"?["ta-in","ta"]:["en-in","en-gb","en-us","en"];
 for(const w of want){const v=vs.find(v=>v.lang&&v.lang.toLowerCase().startsWith(w));if(v)return v}
 return vs[0];
}
function voiceBar(){
 let bar=document.getElementById("voiceBar");
 if(bar)return bar;
 bar=document.createElement("div");bar.id="voiceBar";bar.className="voice-bar hidden";
 bar.innerHTML=`<span class="vb-label">${speakerSVG()} <b id="vbState">Listening…</b></span>
  <button class="viz-btn" id="vbPause" onclick="ZDA_VOICE.togglePause()">❚❚ Pause</button>
  <button class="viz-btn" onclick="ZDA_VOICE.cycleRate()" id="vbRate">${VP.rate}×</button>
  <button class="viz-btn" onclick="ZDA_VOICE.cycleLang()" id="vbLang">${VP.lang==="ta"?"Tamil mix":"English"}</button>
  <button class="viz-btn" onclick="ZDA_VOICE.stop()">■ Stop</button>`;
 document.body.appendChild(bar);return bar;
}
function setBar(state){
 const bar=voiceBar();
 bar.classList.toggle("hidden",!state);
 if(state){document.getElementById("vbState").textContent=state;
  document.getElementById("vbRate").textContent=VP.rate+"×";
  document.getElementById("vbLang").textContent=VP.lang==="ta"?"Tamil mix":"English";
  document.getElementById("vbPause").innerHTML=paused?"▶ Resume":"❚❚ Pause";}
}
function clearHighlight(){if(highlighted){highlighted.classList.remove("speaking");highlighted=null}}
function chunkText(text){
 const clean=String(text||"").replace(/\s+/g," ").trim();
 if(!clean)return[];
 const parts=clean.match(/[^.!?]+[.!?]+|\S[^.!?]*$/g)||[clean];
 const out=[];let cur="";
 parts.forEach(p=>{if((cur+" "+p).length>190){if(cur)out.push(cur.trim());cur=p}else cur+=" "+p});
 if(cur.trim())out.push(cur.trim());
 return out;
}
function speakNext(){
 if(qIndex>=queue.length){speaking=false;paused=false;clearHighlight();setBar(null);return}
 const item=queue[qIndex];
 if(onEachCb)onEachCb(item,qIndex);
 clearHighlight();
 if(item.el){highlighted=item.el;highlighted.classList.add("speaking");
  highlighted.scrollIntoView({behavior:"smooth",block:"center"})}
 const chunks=chunkText(item.text);
 if(!chunks.length){qIndex++;speakNext();return}
 let ci=0;
 const speakChunk=()=>{
  if(!speaking)return;
  if(ci>=chunks.length){qIndex++;speakNext();return}
  const u=new SpeechSynthesisUtterance(chunks[ci]);
  const lang=(item.lang||VP.lang)==="ta"?"ta":"en";
  const v=pickVoice(lang);
  if(v){u.voice=v;u.lang=v.lang}else u.lang=lang==="ta"?"ta-IN":"en-IN";
  u.rate=VP.rate;
  u.onend=()=>{ci++;speakChunk()};
  u.onerror=()=>{ci++;speakChunk()};
  speechSynthesis.speak(u);
 };
 speakChunk();
}
function startQueue(items,onEach){
 if(!("speechSynthesis" in window)){
  setBar("Voice not available on this browser");
  setTimeout(()=>setBar(null),3500);return false;
 }
 ZDA_VOICE.stop(true);
 queue=items.filter(i=>i&&i.text&&i.text.trim());
 if(!queue.length){setBar("Nothing to read here");setTimeout(()=>setBar(null),2500);return false}
 qIndex=0;speaking=true;paused=false;onEachCb=onEach||null;
 const hasTa=!!pickVoice("ta")&&(speechSynthesis.getVoices()||[]).some(v=>v.lang&&v.lang.toLowerCase().startsWith("ta"));
 setBar(VP.lang==="ta"&&!hasTa?"Listening… (no Tamil voice on device, using English)":"Listening…");
 /* iOS needs voices loaded; getVoices may populate async */
 if(!(speechSynthesis.getVoices()||[]).length){
  speechSynthesis.onvoiceschanged=()=>{speechSynthesis.onvoiceschanged=null};
 }
 speakNext();return true;
}
const ZDA_VOICE={
 listenLesson(){
  const box=document.getElementById("lessonBox");if(!box)return;
  const items=[];
  box.querySelectorAll(".goal,.tang-note,.body h3,.body p,.body li,.card.example p,.card.architect p,.tbl-wrap,.code-wrap").forEach(el=>{
   if(el.classList.contains("code-wrap"))items.push({text:"SQL example is on screen. Pause and look at it.",el});
   else if(el.classList.contains("tbl-wrap"))items.push({text:"Comparison table is on screen. Pause and read the rows.",el});
   else if(el.classList.contains("tang-note")){if(VP.lang==="ta")items.push({text:el.innerText.replace(/^Tanglish-la:\s*/,""),el,lang:"ta"})}
   else items.push({text:el.innerText,el});
  });
  startQueue(items);
 },
 listenVisual(btn){
  const root=rootOf(btn);if(!root)return;
  ZDA_VIZ.stopAll();
  const steps=stepsOf(root);
  const items=steps.map((s,i)=>({text:`Step ${i+1}. ${s.c}`,step:i+1,
   tang:s.tang||""}));
  /* interleave Tanglish caption when Tamil mix chosen */
  const expanded=[];
  items.forEach(it=>{expanded.push(it);
   if(VP.lang==="ta"&&it.tang)expanded.push({text:it.tang,step:it.step,lang:"ta"})});
  startQueue(expanded,(item)=>{if(item.step)ZDA_VIZ.goTo(root,item.step)});
 },
 listenAnswer(btn){
  const msg=btn.closest(".msg");if(!msg)return;
  const items=[];
  msg.querySelectorAll("h4,p,li,.code-wrap").forEach(el=>{
   if(el.closest(".viz")||el.closest(".msg-tools")||el.closest(".chips")||el.closest(".rel"))return;
   if(el.classList.contains("code-wrap"))items.push({text:"SQL example is on screen.",el});
   else if(el.classList.contains("tang")){if(VP.lang==="ta")items.push({text:el.innerText,el,lang:"ta"})}
   else items.push({text:el.innerText,el});
  });
  startQueue(items);
 },
 togglePause(){
  if(!speaking)return;
  if(paused){speechSynthesis.resume();paused=false;setBar("Listening…")}
  else{speechSynthesis.pause();paused=true;setBar("Paused")}
 },
 cycleRate(){
  VP.rate=VP.rate===0.85?1:(VP.rate===1?1.15:0.85);saveVP();
  setBar(paused?"Paused":"Listening…");
 },
 cycleLang(){
  VP.lang=VP.lang==="en"?"ta":"en";saveVP();
  setBar(paused?"Paused":"Listening…");
 },
 stop(silent){
  if("speechSynthesis" in window)speechSynthesis.cancel();
  speaking=false;paused=false;queue=[];qIndex=0;onEachCb=null;clearHighlight();
  if(!silent)setBar(null);
 },
 prefs:()=>({...VP})
};
window.ZDA_VOICE=ZDA_VOICE;
})();
