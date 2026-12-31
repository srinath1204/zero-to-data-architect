window.CONTENT_D = [
  {
    "id": "m16",
    "num": 16,
    "title": "Distributed Data Systems",
    "tagline": "Many machines, one truth — or an honest trade-off",
    "icon": "⬡",
    "lessons": [
      {
        "id": "m16l1",
        "title": "CAP, PACELC and Consistency Models",
        "mins": 12,
        "goal": "Choose a consistency level per operation, knowing exactly what you give up during a network partition and in normal latency.",
        "tanglish": "Partition vandha, availability-a consistency-a nu choose pannanum; renduume full-a kidaikkadhu.",
        "body": [
          "When data lives on one machine, life is simple: a read after a write sees that write. The moment data is copied to 3 machines in 2 cities, a network failure can split them into groups that cannot talk. That split is a partition, and every design decision after that is a trade-off.",
          "## CAP theorem, correctly stated",
          "CAP says: during a partition (P), a system can offer Consistency (every read sees the latest write, or an error) or Availability (every request gets a non-error answer), not both. Note the fine print: CAP consistency means linearizability, the strongest model. CAP says nothing about normal operation when there is no partition, and partitions are rare but never impossible — a switch reboot, a cut fibre, a cloud AZ failure.",
          "- CP systems: refuse or delay work to stay correct. Example: a bank ledger, etcd, ZooKeeper, Spanner for its default reads.",
          "- AP systems: keep answering, accept temporary disagreement, repair later. Example: a shopping cart, DNS, Cassandra in eventual mode, Dynamo-style stores.",
          "- 'CA' is not a real option in a distributed system: you cannot choose to never have partitions, only to pretend.",
          "## PACELC: the trade-off you pay every day",
          "PACELC extends CAP: if Partition, choose Availability or Consistency; Else (normal operation), choose Latency or Consistency. This matters more in practice, because partitions happen a few times a year but latency is paid on every request. Reading from the nearest replica might take 2 ms but be stale; reading from a quorum across regions might take 80 ms but be current. Dynamo-style systems are PA/EL; Spanner is PC/EC; many systems let you tune per query.",
          "## The consistency ladder",
          "- Linearizability: operations appear to happen instantly at one point in time, in real-time order. If write W finishes before read R starts, R sees W. Strongest, slowest, needs coordination.",
          "- Sequential consistency: all nodes see operations in the same order, but not necessarily real-time order. A read can miss a just-finished write if everyone agrees on that order.",
          "- Causal consistency: operations that are causally related (a reply after seeing a message) are seen in that order by everyone; unrelated operations may be reordered. A good middle ground for social and chat data.",
          "- Eventual consistency: if writes stop, replicas converge eventually. No promise about when, or what a read sees meanwhile.",
          "- Read-your-writes: a session guarantee — you always see your own updates, even if others do not yet. Usually done by routing your reads to the leader or remembering your last write version.",
          "- Monotonic reads: you never go back in time; once you have seen version 10, later reads in your session show version 10 or newer, never version 9. Done by pinning a session to one replica or tracking a minimum version.",
          "Session guarantees (read-your-writes plus monotonic reads) fix most user-visible weirdness of eventual consistency at a fraction of the cost of linearizability. A profile page where you update your photo and immediately see the old photo feels broken; a stranger seeing the old photo for 5 more seconds does not."
        ],
        "example": "A food-delivery app stores order status in 3 regions. During a partition between Chennai and Mumbai, an AP design lets both sides accept orders; 40 orders are accepted twice by two kitchens and must be cancelled with refunds. A CP design rejects orders on the minority side for 6 minutes: roughly 900 orders refused, zero duplicates. For order placement the business chose CP; for the restaurant menu (read-heavy, harmless if 1 minute stale) it chose AP with 60-second cache. Same company, two answers — consistency is per operation, not per company.",
        "table": {
          "head": [
            "Model",
            "Promise",
            "Typical cost",
            "Good for"
          ],
          "rows": [
            [
              "Linearizable",
              "Latest write, real-time order",
              "Cross-node coordination, higher latency",
              "Money, inventory, locks"
            ],
            [
              "Causal",
              "Cause before effect, everywhere",
              "Version tracking per record",
              "Chat, comments, social feed"
            ],
            [
              "Read-your-writes",
              "You see your own updates",
              "Session routing or version token",
              "Profile, settings, own posts"
            ],
            [
              "Eventual",
              "Converges if writes stop",
              "Lowest latency, repair logic needed",
              "Likes, view counts, DNS"
            ]
          ]
        },
        "code": "-- Per-query consistency: same table, two operations\n-- Payment balance: must be current (quorum / linearizable)\nSELECT balance FROM accounts WHERE id = 42;  -- consistency = QUORUM\n\n-- Like count on a post: stale by a few seconds is fine\nSELECT like_count FROM posts WHERE id = 9001;  -- consistency = ONE",
        "mistakes": [
          "Saying 'we are AP' for the whole product, then discovering payments also became eventually consistent.",
          "Testing only the happy path: no partition test, so the first real AZ failure reveals split behaviour nobody designed.",
          "Paying linearizable latency (80 ms cross-region) for data nobody minds being 5 seconds stale, like view counters."
        ],
        "architect": "Architect decision: classify every operation, not every database. Money movement, stock reservation and uniqueness checks get strong consistency and accept rejection during partitions. Feeds, counters and recommendations get eventual consistency plus session guarantees. Write the choice, the partition behaviour and the stale window in the design doc; 'eventually consistent' without a repair plan and a maximum staleness target is not a design, it is a hope.",
        "quiz": [
          {
            "q": "During a partition, a CP system will do what?",
            "options": [
              "Answer every request with possibly stale data",
              "Refuse or delay requests rather than answer with wrong data",
              "Automatically become faster",
              "Lose all data"
            ],
            "answer": 1,
            "why": "CP trades availability for correctness: minority side stops answering instead of risking divergent truth."
          },
          {
            "q": "A user updates their profile photo and instantly sees the old one, but strangers seeing it late is acceptable. Cheapest fix?",
            "options": [
              "Make the whole system linearizable",
              "Add read-your-writes session guarantee",
              "Add more replicas",
              "Increase cache TTL"
            ],
            "answer": 1,
            "why": "Session guarantees fix user-visible staleness without paying full coordination cost for everyone."
          },
          {
            "q": "PACELC adds which everyday trade-off beyond CAP?",
            "options": [
              "Disk vs memory",
              "Latency vs consistency when there is no partition",
              "SQL vs NoSQL",
              "Backup vs restore"
            ],
            "answer": 1,
            "why": "Else-branch: even with no partition, strong consistency costs latency on every request."
          }
        ]
      },
      {
        "id": "m16l2",
        "title": "Quorums, Leaderless Replication, CRDTs and Repair",
        "mins": 12,
        "goal": "Compute R + W > N, and design repair so replicas actually converge after failures.",
        "tanglish": "Replica ellame pesikitu vote podum; majority paatha dhaan answer nambalam.",
        "body": [
          "In leaderless replication (Dynamo style: Cassandra, Riak, DynamoDB internals), any node can accept a write and copies it to N replicas. There is no single boss. Correctness comes from overlapping majorities, called quorums.",
          "## Quorum maths",
          "Let N = number of replicas, W = replicas that must acknowledge a write, R = replicas read from. If R + W > N, every read set overlaps every write set in at least one node, so a read always sees the newest completed write (assuming versions are compared correctly). Example: N=3, W=2, R=2: 2+2=4 > 3, strong-ish reads, and the system tolerates 1 node down for both reads and writes. N=3, W=3, R=1: reads are fast (one node), but one dead node blocks all writes. N=3, W=1, R=1: fastest, no overlap guarantee, purely eventual.",
          "- W > N/2 and R > N/2 also prevents two conflicting writes both claiming majority.",
          "- Latency is set by the slowest of the W acknowledgements, so W=2 of 3 usually means waiting for the second-fastest node, not the slowest.",
          "- Quorum overlap guarantees seeing the latest write only if reads compare versions and repair stale copies; it is not magic by itself.",
          "## Sloppy quorum and hinted handoff",
          "If one of the 3 home replicas is down, a strict quorum write fails. A sloppy quorum instead writes to a stand-in node outside the home set, keeping availability. The stand-in stores a hint: 'this record belongs to node X'. When X returns, hinted handoff delivers the record and deletes the hint. Availability improves, but during the outage R + W > N may not hold for the real home set, so reads can be stale — that is the price, stated honestly.",
          "## Anti-entropy and read repair",
          "Replicas drift: missed writes, hints never delivered, bugs. Two repair mechanisms fix drift. Read repair: when a quorum read finds replicas disagreeing, it returns the newest version and writes it back to the stale ones in the background. Anti-entropy: nodes periodically compare Merkle trees (hash trees) of their data; equal hash means equal data, and only differing branches are exchanged, so comparing 10 million records costs a few hashes, not a full copy. Cassandra runs anti-entropy as 'repair' and it must be scheduled, or deleted data can resurrect after tombstones expire.",
          "## CRDTs: merging without a referee",
          "Conflict-free Replicated Data Types are data structures designed so concurrent updates merge automatically and deterministically. A G-Counter keeps one count per node and sums them; a PN-Counter adds a decrement counter; an LWW-register keeps the value with the highest timestamp (simple, but clock skew can silently drop a real update); an OR-Set tracks add/remove tags so a concurrent add survives a remove. CRDTs suit counters, presence, collaborative editing and carts. They do not suit 'balance must never go below zero', because merging two valid spends can produce an invalid total."
        ],
        "example": "A cart service uses N=3 across 3 AZs, W=2, R=2. One AZ dies: writes still succeed (2 of 3), reads still overlap, p99 write latency rises from 18 ms to 25 ms because the second acknowledgement now crosses AZs. If they had chosen W=3 for 'extra safety', that same AZ failure would block 100 percent of writes — more replicas required, less availability. Later, a node down for 9 days returns; anti-entropy repair compares Merkle trees and transfers only 1.2 GB of differing records out of 400 GB stored.",
        "table": {
          "head": [
            "Setting (N=3)",
            "Tolerates",
            "Read sees latest write?",
            "Use when"
          ],
          "rows": [
            [
              "W=2, R=2",
              "1 node down",
              "Yes, overlap guaranteed",
              "Default balanced choice"
            ],
            [
              "W=3, R=1",
              "0 down for writes",
              "Yes",
              "Read-heavy, writes can fail"
            ],
            [
              "W=1, R=1",
              "2 down",
              "No, eventual",
              "Counters, telemetry, max availability"
            ],
            [
              "W=2, R=1",
              "1 down for writes",
              "Not guaranteed",
              "Write-critical, stale reads ok"
            ]
          ]
        },
        "code": "-- Cassandra-style per-query consistency levels\nCONSISTENCY QUORUM;          -- R or W = majority of replicas\nUPDATE carts SET items = items + {'sku-9'} WHERE user_id = 77;\n\nCONSISTENCY ONE;             -- fast, possibly stale\nSELECT items FROM carts WHERE user_id = 77;",
        "mistakes": [
          "Choosing W=3, R=3 'for safety' and discovering one dead node stops the whole system.",
          "Never scheduling anti-entropy repair, so a long-dead node rejoins and resurrects deleted rows.",
          "Using last-write-wins timestamps for money or inventory, where clock skew silently deletes a valid update."
        ],
        "architect": "Architect decision: start with N=3, W=2, R=2 and justify any deviation with numbers — failure tolerance, p99 latency, stale-read impact. Budget repair as an operational cost: Merkle-tree anti-entropy, tombstone grace periods and hint storage are part of the design, not afterthoughts. Reach for CRDTs only where merge semantics match the business rule; where an invariant must hold (balance, stock), use coordination instead.",
        "quiz": [
          {
            "q": "N=5. Which setting guarantees read/write overlap and tolerates 2 nodes down for writes?",
            "options": [
              "W=2, R=2",
              "W=3, R=3",
              "W=5, R=1",
              "W=1, R=5"
            ],
            "answer": 1,
            "why": "R+W=6>5 gives overlap; W=3 still succeeds with 2 of 5 down. W=5 tolerates zero failures."
          },
          {
            "q": "A node was down 3 hours and missed writes. Which mechanism delivers records a stand-in accepted for it?",
            "options": [
              "Read repair",
              "Hinted handoff",
              "Leader election",
              "Compaction"
            ],
            "answer": 1,
            "why": "The stand-in stored hints naming the home node and hands records over when it returns."
          },
          {
            "q": "Two offline devices each spend from the same wallet; merging must never allow negative balance. CRDT counter?",
            "options": [
              "Yes, counters always merge safely",
              "No — merged spends can break the invariant; needs coordination",
              "Yes if timestamps are used",
              "Yes with more replicas"
            ],
            "answer": 1,
            "why": "CRDTs merge data, they cannot enforce a global invariant like balance >= 0."
          }
        ]
      },
      {
        "id": "m16l3",
        "title": "Consistent Hashing and Sharding Strategies",
        "mins": 12,
        "goal": "Split data across nodes so growth moves little data, and pick a shard key that will not create a hot shard.",
        "tanglish": "Data-va pirichu vaikkalam, aana oru shard mattum over-load aaga koodadhu.",
        "body": [
          "One database node has limits: say 50,000 writes/second and 4 TB of fast storage. Sharding splits data across nodes, each owning a subset. The hard parts are choosing the split rule (shard key) and changing the split later without downtime.",
          "## Sharding strategies",
          "- Range sharding: keys in ranges, e.g. user_id 1-1M on shard A. Range scans are easy, but new users all land on the last shard — a write hotspot. Time-based keys have the same problem.",
          "- Hash sharding: hash(key) mod number-of-shards. Load spreads evenly, but range queries scatter to all shards, and changing shard count reshuffles almost everything if you use plain modulo.",
          "- Directory sharding: a lookup table maps key or tenant to shard. Flexible (move one big tenant alone), but the directory is a critical, must-be-cached service.",
          "- Geo sharding: data placed by region for latency and law (EU data stays in EU). Cross-region queries and users who move become the hard cases.",
          "## Consistent hashing and virtual nodes",
          "Consistent hashing places nodes and keys on a hash ring (0 to 2^32). A key belongs to the next node clockwise. Adding a node only steals keys from its neighbour: with 10 nodes becoming 11, roughly 1/11 of keys move, not 10/11 as with modulo. Virtual nodes (vnodes) give each physical node many ring positions, e.g. 128 vnodes per node, which evens out load (a node might otherwise own 25 percent of the ring by luck) and spreads a dead node's load across many survivors instead of dumping it on one neighbour.",
          "## Resharding and rebalancing",
          "Growth means splitting hot shards and moving data while traffic continues. Safe pattern: dual-write or change-stream from old to new, backfill in throttled batches, verify row counts and checksums, flip reads, then stop old writes. Throttling matters: copying 2 TB at full speed can saturate network and disk and cause the outage you were trying to prevent; copying at 100 MB/s takes about 5.5 hours but keeps p99 latency flat. Pre-splitting into many logical shards (e.g. 1,024 logical shards mapped onto 16 physical nodes) makes rebalancing a mapping change, not a data-format change.",
          "## Choosing the shard key",
          "The key decides everything: cardinality (many distinct values), spread (no celebrity tenant with 40 percent of traffic), and query fit (most queries include the key, so they hit one shard). Sharding orders by user_id makes 'my orders' fast and 'all orders today' a scatter-gather across every shard. There is no key that makes every query local; pick for the dominant query and build secondary indexes or a warehouse for the rest."
        ],
        "example": "A messaging app shards by user_id hash into 1,024 logical shards on 16 nodes. One celebrity account generates 8 percent of all writes; because it is one key, it sits on one shard and that node hits 95 percent CPU while others idle at 40 percent. Fix options: shard that account's data by user_id + bucket (0-15) and merge on read, or move it to a dedicated node via directory mapping. Adding 4 nodes later moves about 20 percent of logical shards — a mapping update plus throttled copy — instead of rehashing every row.",
        "table": {
          "head": [
            "Strategy",
            "Strength",
            "Weakness",
            "Typical use"
          ],
          "rows": [
            [
              "Range",
              "Range scans local",
              "Hot last shard",
              "Time series with care, ordered keys"
            ],
            [
              "Hash",
              "Even load spread",
              "Scatter-gather queries",
              "User/session data by ID"
            ],
            [
              "Directory",
              "Move single tenants",
              "Lookup service critical",
              "Multi-tenant SaaS"
            ],
            [
              "Geo",
              "Latency + data law",
              "Cross-region queries hard",
              "Global consumer apps"
            ]
          ]
        },
        "code": "-- Logical shards first, physical nodes second\n-- 1024 logical shards -> mapped to nodes, easy to rebalance\nshard_id = hash(user_id) % 1024\nnode     = shard_map[shard_id]   -- move shard = update map + copy\n\n-- Hot account escape hatch: sub-shard by bucket\nshard_id = hash(user_id || ':' || (msg_id % 16)) % 1024",
        "mistakes": [
          "Sharding by created_at or auto-increment ID, so all new writes hammer one shard.",
          "Using hash(key) % node_count, then rehashing nearly all data when adding one node.",
          "Picking a low-cardinality key like country: 3 countries means 3 shards forever, one holding 80 percent of data."
        ],
        "architect": "Architect decision: over-shard logically from day one (512-4,096 logical shards), map to physical nodes, and rehearse moving a shard before you need it. Choose the key for the top query and write spread, accept scatter-gather elsewhere, and have a written hot-key escape plan. Resharding under pressure with no rehearsal is how a growth problem becomes an outage.",
        "quiz": [
          {
            "q": "10 nodes grow to 11 with consistent hashing. Roughly how much data moves?",
            "options": [
              "About 90 percent",
              "About 1/11, roughly 9 percent",
              "Nothing ever moves",
              "Exactly 50 percent"
            ],
            "answer": 1,
            "why": "Only keys falling to the new node's ring ranges move; modulo hashing would move most keys."
          },
          {
            "q": "Why use 128 virtual nodes per physical node?",
            "options": [
              "Encryption",
              "Even load spread and a dead node's load spreads to many survivors",
              "Faster hashing",
              "More storage"
            ],
            "answer": 1,
            "why": "Vnodes smooth ring ownership and avoid dumping a failed node's whole range on one neighbour."
          },
          {
            "q": "Sharding orders by order_date. Biggest risk?",
            "options": [
              "Queries too fast",
              "All today's writes hit one hot shard",
              "Too many shards",
              "Hash collisions"
            ],
            "answer": 1,
            "why": "Time keys concentrate current writes on the newest range — classic hotspot."
          }
        ]
      },
      {
        "id": "m16l4",
        "title": "Replication Topologies, Consensus and Split-Brain",
        "mins": 12,
        "goal": "Compare single-leader, multi-leader and leaderless designs, and explain how Raft/Paxos and fencing prevent two bosses.",
        "tanglish": "Rendu leader vandha data rendu vidhama pogum; fencing dhaan adha thadukkum.",
        "body": [
          "Replication copies data to several nodes for availability, read scale and durability. The topology decides who may accept writes and what conflicts are possible.",
          "## Three topologies",
          "- Single-leader: one node takes all writes, followers copy its log. Simple, no write conflicts, reads can go to followers (possibly stale). Weakness: leader is a write bottleneck and failover takes seconds; async followers can lose the last writes if the leader dies (replication lag).",
          "- Multi-leader: several nodes accept writes (often one per region) and replicate to each other. Writes stay local and fast (5 ms vs 150 ms cross-ocean), but the same record edited in two regions conflicts and needs a merge rule. Good for geo-distributed, conflict-tolerant data.",
          "- Leaderless: any node accepts writes, quorums decide (previous lesson). No failover pause, but reads/writes pay quorum cost and conflict resolution is on you.",
          "## Consensus: Raft and Paxos intuition",
          "Consensus lets a group agree on one ordered log despite failures, as long as a majority is alive. Raft intuition: nodes elect a leader for a term; clients send writes to the leader; the leader appends to its log, replicates to followers, and commits once a majority has stored the entry; followers apply committed entries in order. If the leader dies, a new election picks a node with the most up-to-date log. Paxos reaches the same guarantee with a more general, harder-to-implement protocol; Multi-Paxos adds a stable leader much like Raft. Numbers: 5 nodes tolerate 2 failures; 3 tolerate 1; 2 tolerate 0 — even counts buy nothing, use odd. Consensus costs latency: a commit needs a majority round trip, so cross-region consensus (150 ms RTT) makes every write take at least ~150 ms.",
          "## Leader election, split-brain and fencing",
          "Split-brain: a network partition leaves two sides each believing they are leader, both accepting writes, data diverges. Majority quorum prevents both sides committing (only one side can hold a majority), but a deposed leader that does not know it was deposed can still cause damage — writing to shared storage, sending emails, charging cards. Fencing stops it: every leadership term carries a monotonically increasing fencing token; storage and downstream systems reject any operation carrying an older token than the highest seen. A lock or lease without fencing is unsafe, because a paused process (GC pause, VM freeze) can wake up after its lease expired and act as if it still owns the resource."
        ],
        "example": "A payment service runs Raft with 5 nodes in one region: commit latency 4 ms, tolerates 2 node losses. Product asks for active-active in 2 regions 140 ms apart. Options priced honestly: one Raft group stretched across regions makes every payment wait ~140 ms and a partition halts the minority region; multi-leader per region keeps 5 ms writes but two regions can both approve spending the same balance. Decision: single Raft group per account's home region, cross-region async replica for disaster recovery with a stated RPO of under 5 seconds of transactions.",
        "table": {
          "head": [
            "Topology",
            "Write path",
            "Conflicts?",
            "Failover",
            "Best for"
          ],
          "rows": [
            [
              "Single-leader",
              "One node",
              "No",
              "Seconds, possible data loss if async",
              "Most OLTP, Postgres/MySQL"
            ],
            [
              "Multi-leader",
              "One per region",
              "Yes, merge rule needed",
              "None for writes",
              "Geo apps, offline-first"
            ],
            [
              "Leaderless",
              "Any node, quorum",
              "Yes, versions/CRDTs",
              "None",
              "High availability key-value"
            ]
          ]
        },
        "code": "-- Fencing token check at the storage layer\n-- Leader term increases on every election: 41, 42, 43...\nUPDATE accounts SET balance = balance - 500\nWHERE id = 42 AND fencing_token <= 43;  -- stale leader (41) rejected\n\n-- Raft sizing rule: odd numbers only\n-- 3 nodes -> tolerate 1 failure | 5 nodes -> tolerate 2",
        "mistakes": [
          "Running 2-node 'HA' and expecting fault tolerance: losing either node loses majority.",
          "Using a distributed lock with a TTL but no fencing token, so a paused ex-owner corrupts data after waking.",
          "Making replication asynchronous, then promising zero data loss on leader failure."
        ],
        "architect": "Architect decision: default to single-leader with synchronous commit to a majority for anything with invariants; accept multi-leader only where conflicts are mergeable by a written rule; use leaderless where availability beats freshness. Any leader-based design must state election timeout, failover time, replication lag RPO, and fencing at every downstream that a zombie leader could touch.",
        "quiz": [
          {
            "q": "5-node Raft cluster: how many node failures can it tolerate and still commit?",
            "options": [
              "1",
              "2",
              "3",
              "4"
            ],
            "answer": 1,
            "why": "Majority of 5 is 3, so 2 can fail. Even-sized clusters add cost without tolerance."
          },
          {
            "q": "An old leader wakes from a 60-second pause and writes with its old term. What stops it?",
            "options": [
              "A longer lease",
              "Fencing token checked by storage",
              "More replicas",
              "A faster network"
            ],
            "answer": 1,
            "why": "Storage rejects operations whose fencing token is older than the highest seen."
          },
          {
            "q": "Multi-leader across regions mainly trades what for local write latency?",
            "options": [
              "Storage cost",
              "Write conflicts that need merge rules",
              "Read speed",
              "Backup size"
            ],
            "answer": 1,
            "why": "Same record edited in two regions diverges; you must define how it merges."
          }
        ]
      }
    ]
  },
  {
    "id": "m17",
    "num": 17,
    "title": "Storage Engines and DB Internals Advanced",
    "tagline": "Why the disk layout decides your query speed",
    "icon": "▦",
    "lessons": [
      {
        "id": "m17l1",
        "title": "B-Tree vs LSM-Tree and Amplification",
        "mins": 12,
        "goal": "Predict write, read and space amplification for B-tree and LSM engines and choose per workload.",
        "tanglish": "B-tree padikka fast, LSM ezhudha fast; renduume oru cost oda dhaan varum.",
        "body": [
          "Every database engine answers one question: when a write arrives, where does it go, and what extra work does that create later? The two dominant answers are the B-tree (Postgres, MySQL/InnoDB, SQLite) and the LSM-tree (Cassandra, RocksDB, LevelDB, HBase).",
          "## B-tree: update in place",
          "A B-tree stores sorted pages (typically 8-16 KB) in a balanced tree. A point lookup reads about 3-4 pages for 100 million rows. Updates modify the page in place: read the page if not cached, change it, write it back, plus a write-ahead log entry. Random writes to scattered pages are the cost; a 100-byte row update can dirty a 16 KB page, a write amplification of roughly 100x at page level before the WAL is counted, softened by caching and page reuse.",
          "## LSM-tree: append, then merge",
          "An LSM-tree buffers writes in an in-memory memtable, flushes it as an immutable sorted file (SSTable), and merges SSTables in the background through compaction. Writes are sequential appends — very fast, often 5-10x the ingest rate of a B-tree on the same disk. The bill arrives elsewhere: a read may check the memtable plus several SSTables (bloom filters skip most), and compaction rewrites data repeatedly.",
          "- Size-tiered compaction: merge similar-sized files; low write amplification (about 5-10x) but high space amplification (up to 2x disk during merges) and worse read amplification.",
          "- Leveled compaction: files organised in levels with bounded overlap; space amplification near 1.1x and reads check fewer files, but write amplification can reach 10-30x.",
          "- Universal / tiered variants trade between the two; RocksDB lets you tune per level.",
          "## The three amplifications",
          "Write amplification: bytes written to disk divided by bytes the user wrote. Read amplification: disk reads per logical read. Space amplification: disk used divided by live data size. You can optimise two, never all three — this is the RUM conjecture (Read, Update, Memory/space). A workload writing 20,000 small updates/second with rare reads wants LSM; a workload doing point reads and range scans with moderate writes wants a B-tree.",
          "Deletes differ too: B-trees reclaim space on page merge/vacuum; LSM writes a tombstone and reclaims only when compaction passes over the old versions — a delete-heavy LSM table can hold gigabytes of dead data until compaction catches up."
        ],
        "example": "A telemetry service ingests 60,000 sensor writes/second, each 200 bytes (12 MB/s logical). On a B-tree engine, random page updates saturated the disk at 25,000 writes/second. On an LSM engine with leveled compaction, ingest ran at 90,000/second, but measured write amplification was 14x, so the disk actually absorbed about 170 MB/s of compaction writes — fine on NVMe rated for it, fatal for a cheap SSD's endurance budget (at 170 MB/s, a 600 TBW drive wears out in about 41 days). The fix was size-tiered compaction for the raw table (write amp 6x) plus more disk headroom for space amp.",
        "table": {
          "head": [
            "Property",
            "B-tree",
            "LSM-tree"
          ],
          "rows": [
            [
              "Write pattern",
              "Random page updates",
              "Sequential appends + compaction"
            ],
            [
              "Point read",
              "3-4 page reads, predictable",
              "Memtable + SSTables, bloom filters help"
            ],
            [
              "Write amplification",
              "Page + WAL, moderate",
              "5-30x depending on compaction"
            ],
            [
              "Space amplification",
              "~1.3-2x with fragmentation",
              "1.1x leveled, up to 2x tiered"
            ],
            [
              "Range scan",
              "Excellent, sorted pages",
              "Good after compaction, worse with many files"
            ],
            [
              "Examples",
              "Postgres, InnoDB, SQLite",
              "Cassandra, RocksDB, HBase"
            ]
          ]
        },
        "code": "-- Same table, two engines: measure, do not guess\n-- B-tree (Postgres): point reads + range scans\nCREATE INDEX idx_events_user_time ON events (user_id, created_at);\n\n-- LSM (Cassandra): partition key first, clustering sorted\nCREATE TABLE events (user_id bigint, created_at timestamp, payload text,\n  PRIMARY KEY (user_id, created_at))\n  WITH compaction = {'class': 'LeveledCompactionStrategy'};",
        "mistakes": [
          "Choosing LSM for a read-heavy, update-in-place workload and then fighting compaction debt forever.",
          "Ignoring SSD endurance: 20x write amplification quietly eats the drive's TBW rating.",
          "Deleting 50 percent of an LSM table and expecting disk space back immediately; tombstones wait for compaction."
        ],
        "architect": "Architect decision: match engine to access pattern with measured amplification, not brand preference. Write-heavy append workloads with key-based reads suit LSM; mixed OLTP with joins, range scans and in-place updates suits B-trees. Whatever you pick, monitor compaction debt / vacuum debt as a first-class metric — an engine falling behind on background merging is an outage on a timer.",
        "quiz": [
          {
            "q": "Logical writes are 10 MB/s and measured write amplification is 20x. Disk write load?",
            "options": [
              "10 MB/s",
              "50 MB/s",
              "200 MB/s",
              "2 MB/s"
            ],
            "answer": 2,
            "why": "10 x 20 = 200 MB/s actually written, which also drives SSD wear."
          },
          {
            "q": "Leveled compaction mainly improves what, at what cost?",
            "options": [
              "Space and read amplification, at higher write amplification",
              "Write speed, at higher space use",
              "Nothing, it is strictly better",
              "Backup speed"
            ],
            "answer": 0,
            "why": "Bounded overlap keeps disk and reads lean but rewrites data more often."
          },
          {
            "q": "Workload: 50k appends/sec, reads by exact key, rare updates. Best default?",
            "options": [
              "B-tree",
              "LSM-tree",
              "Flat files",
              "In-memory only"
            ],
            "answer": 1,
            "why": "Sequential appends and bloom-filtered point reads fit LSM strengths."
          }
        ]
      },
      {
        "id": "m17l2",
        "title": "Row vs Columnar Storage, Compression and Vectorized Execution",
        "mins": 12,
        "goal": "Explain why analytical scans are 10-100x faster columnar, and pick encodings per column type.",
        "tanglish": "Row store oru record full-a padikkum; column store thevaiyaana column mattum padikkum.",
        "body": [
          "Row storage keeps all columns of a record together: fetching one order by ID reads one page containing everything. Columnar storage keeps all values of one column together: summing one column over 100 million rows reads only that column's bytes, nothing else. This single layout choice explains most OLTP vs OLAP performance differences.",
          "## Why columnar wins analytics",
          "An orders table has 20 columns averaging 200 bytes per row; 100 million rows is 20 GB. A query summing amount by month touches 2 columns (amount, month): row store reads most of 20 GB, columnar reads about 1.2 GB before compression. Similar values sitting together also compress extremely well, often another 5-10x, so the scan may read 150 MB from disk instead of 20 GB — that is the 100x speedup, mostly from reading less, not from cleverer CPU work.",
          "## Encodings: compression with structure",
          "- Dictionary encoding: replace repeated values with small codes; a status column with 5 distinct values becomes 3 bits per row plus a tiny dictionary. Filters can run on codes without decoding.",
          "- Run-length encoding (RLE): sorted data has long repeats; store (value, count) pairs. A country column sorted by country: 100 million rows become ~200 runs.",
          "- Delta encoding: store differences; timestamps 1 second apart become tiny deltas, then bit-packed. IDs and timestamps love this.",
          "- Bit-packing: values under 1,000 need 10 bits, not 32; pack 32 values into 40 bytes instead of 128.",
          "- Frame-of-reference and FOR-delta combine a base value with small offsets per block.",
          "## Vectorized execution",
          "Row-at-a-time engines evaluate expressions per row with function-call overhead and poor CPU cache use. Vectorized engines (DuckDB, ClickHouse, Velox-based systems) process batches of 1,024-8,192 values with tight loops the compiler turns into SIMD instructions, operating on encoded data where possible (compare dictionary codes, sum deltas). Combined with late materialization — filter first on cheap columns, fetch other columns only for surviving rows — a filter keeping 0.1 percent of rows avoids decoding 99.9 percent of the rest.",
          "Columnar weakness is equally clear: updating one row touches every column file, and fetching a full record by ID assembles pieces from 20 places. That is why warehouses are columnar and transactional stores are row-based, and why HTAP systems keep both copies."
        ],
        "example": "A reporting query over 2 years of orders (240 million rows, 48 GB row store) took 95 seconds and read 41 GB. Moved to columnar Parquet partitioned by month with dictionary-encoded status and delta-encoded timestamps, the same query read 380 MB and finished in 1.8 seconds. The win breakdown: column pruning about 8x, compression about 6x, vectorized filtering the rest. Meanwhile the checkout service stayed on the row store, where fetching one order is a single 8 KB page read taking 0.2 ms.",
        "table": {
          "head": [
            "Property",
            "Row store",
            "Columnar store"
          ],
          "rows": [
            [
              "Fetch one record by ID",
              "One page, ideal",
              "Assemble from many column chunks"
            ],
            [
              "Scan 2 of 20 columns",
              "Reads nearly everything",
              "Reads only those columns"
            ],
            [
              "Compression",
              "Modest, mixed types per page",
              "Excellent, similar values together"
            ],
            [
              "Single-row update",
              "Cheap, in place",
              "Expensive, touches all columns"
            ],
            [
              "Best for",
              "OLTP, point lookups",
              "OLAP, aggregations, scans"
            ]
          ]
        },
        "code": "-- Columnar layout choices that matter\n-- Partition + sort so RLE/dictionary encoding bite\nCREATE TABLE orders_col AS\nSELECT * FROM orders ORDER BY order_month, status;\n-- status: 5 values -> dictionary codes\n-- created_at: sorted -> delta + bit-packing\n-- amount: sum(amount) reads only the amount column chunks",
        "mistakes": [
          "Running heavy analytical scans on the OLTP row store and blaming the database for being slow.",
          "Storing high-cardinality random UUIDs in a columnar table and expecting compression; random data does not compress.",
          "Updating millions of individual rows in a columnar warehouse instead of batch merge/delete-insert."
        ],
        "architect": "Architect decision: keep transactional data row-based, replicate to columnar for analytics, and treat sort order as a design decision — sorting by the main filter column unlocks RLE, zone maps and partition pruning together. Estimate scan cost in bytes read, not rows: if a query reads 40 GB to answer a dashboard, no index tuning will save it; layout will.",
        "quiz": [
          {
            "q": "20-column table, query sums 1 column over all rows. Main columnar advantage?",
            "options": [
              "Faster CPU",
              "Reads only that column's compressed bytes",
              "More indexes",
              "Bigger cache"
            ],
            "answer": 1,
            "why": "Column pruning plus compression cuts bytes read by one to two orders of magnitude."
          },
          {
            "q": "A sorted country column with 200 countries over 100M rows compresses best with?",
            "options": [
              "Delta encoding",
              "Run-length encoding",
              "No encoding",
              "Hashing"
            ],
            "answer": 1,
            "why": "Long runs of the same value become (value, count) pairs."
          },
          {
            "q": "Vectorized execution processes data how?",
            "options": [
              "One row at a time with callbacks",
              "Batches of thousands of values in tight SIMD-friendly loops",
              "Only in memory",
              "Without reading disk"
            ],
            "answer": 1,
            "why": "Batch processing amortises overhead and uses CPU vector instructions."
          }
        ]
      },
      {
        "id": "m17l3",
        "title": "Postgres vs MySQL/InnoDB Internals: MVCC, WAL and the Buffer Pool",
        "mins": 12,
        "goal": "Diagnose bloat, vacuum debt, checkpoint spikes and buffer-pool misses in the two dominant OLTP engines.",
        "tanglish": "VACUUM odalana table perusaagum; checkpoint spike vandha latency yerum.",
        "body": [
          "Postgres and MySQL/InnoDB both give ACID transactions with MVCC (multi-version concurrency control): readers do not block writers because each transaction sees a snapshot version of rows. They implement it differently, and the difference shows up in operations.",
          "## Postgres: versions in the table, vacuum cleans",
          "Postgres stores every row version physically in the table heap. An UPDATE writes a new row version and marks the old one dead; indexes point to versions. Dead tuples are reclaimed by VACUUM (autovacuum in practice), which also updates visibility maps and statistics. If vacuum falls behind — long-running transactions block cleanup, or autovacuum is throttled — tables and indexes bloat: a 10 GB table with 60 percent dead tuples scans like 25 GB. HOT updates (same page, no indexed column changed) avoid new index entries and are the fast path worth designing for.",
          "## InnoDB: clustered index, undo log versions",
          "InnoDB stores the table itself as a B-tree keyed by primary key (clustered PK); secondary indexes store the PK value and look the row up again. Old versions live in the undo log, so the table holds mainly current rows and a purge thread cleans undo history. Consequences: choose a narrow, ever-increasing PK (bigint) — a random UUID PK fragments the clustered tree and bloats every secondary index. The change buffer defers secondary-index updates for pages not in memory, turning random writes into buffered merges; it helps write-heavy secondary indexes and is useless (even harmful) for SSDs with everything cached.",
          "## WAL, redo and checkpoints",
          "Both engines write a log before data: Postgres WAL, InnoDB redo log. A commit is durable once the log record is fsynced; data pages flush later. Checkpoints periodically flush dirty pages and mark a recovery start point. Checkpoint tuning is latency tuning: too aggressive and you get I/O spikes every checkpoint (p99 jumps from 5 ms to 200 ms); too lazy and crash recovery replays gigabytes of WAL for tens of minutes. Spread checkpoint writes over time (checkpoint_completion_target in Postgres) and size WAL/redo for your write rate — at 50 MB/s of WAL, a 1 GB redo log cycles every 20 seconds and forces constant flushing.",
          "## Buffer pool and I/O patterns",
          "The buffer pool (shared_buffers in Postgres, innodb_buffer_pool_size in MySQL) caches hot pages in RAM. Working set fits in RAM: point reads are microseconds. It does not: every read is a random disk I/O, and even NVMe random reads cost 50-100 microseconds plus queueing. Sequential I/O is 10-50x cheaper per byte than random, which is why LSM appends and columnar scans beat random page updates at scale. fsync is the durability boundary: fsync on every commit with 1,000 commits/second needs storage that can fsync that fast, or group commit batching — never 'fix' it by disabling fsync unless losing committed transactions is acceptable, in writing."
        ],
        "example": "A Postgres orders table grew from 8 GB to 31 GB while live data stayed near 9 GB. Cause: a reporting transaction left open for 6 hours blocked vacuum from removing dead tuples, while updates created 40 million dead versions. Fix: kill the idle-in-transaction session, set idle_in_transaction_session_timeout to 5 minutes, raise autovacuum workers, and run vacuum to reclaim. In a MySQL twin case, switching the PK from random UUID to auto-increment bigint cut table size 38 percent and insert p99 from 22 ms to 6 ms.",
        "table": {
          "head": [
            "Area",
            "Postgres",
            "MySQL / InnoDB"
          ],
          "rows": [
            [
              "Row versions",
              "In heap, vacuum reclaims",
              "Undo log, purge thread cleans"
            ],
            [
              "Table layout",
              "Heap + separate indexes",
              "Clustered B-tree by PK"
            ],
            [
              "Secondary index",
              "Points to row version (TID)",
              "Stores PK, second lookup"
            ],
            [
              "Log",
              "WAL",
              "Redo log (+ undo)"
            ],
            [
              "Classic pain",
              "Bloat when vacuum blocked",
              "UUID PK fragmentation, undo growth"
            ],
            [
              "Deferred index writes",
              "None (HOT updates help)",
              "Change buffer"
            ]
          ]
        },
        "code": "-- Postgres: find bloat and vacuum blockers\nSELECT relname, n_dead_tup, last_autovacuum\nFROM pg_stat_user_tables ORDER BY n_dead_tup DESC LIMIT 10;\n\nSELECT pid, state, now() - xact_start AS txn_age\nFROM pg_stat_activity WHERE state = 'idle in transaction';\n\n-- Spread checkpoint I/O instead of spiking\n-- postgresql.conf: checkpoint_completion_target = 0.9",
        "mistakes": [
          "Leaving idle-in-transaction sessions open, silently blocking vacuum for hours.",
          "Using random UUID primary keys in InnoDB and bloating every secondary index.",
          "Disabling fsync for speed without telling anyone committed data can vanish on power loss."
        ],
        "architect": "Architect decision: pick Postgres for complex queries, rich types and extension ecosystem; InnoDB where its clustered layout and operational familiarity fit — then operate the engine you picked properly. Size the buffer pool to the working set, tune checkpoints for smooth I/O, alert on dead tuples / undo history length, and treat long transactions as incidents, not background noise.",
        "quiz": [
          {
            "q": "Postgres table is 31 GB, live data 9 GB, autovacuum running but not reclaiming. Likely cause?",
            "options": [
              "Too many indexes",
              "A long open transaction blocking dead-tuple cleanup",
              "WAL too small",
              "Buffer pool too big"
            ],
            "answer": 1,
            "why": "Vacuum cannot remove versions still visible to the oldest open transaction."
          },
          {
            "q": "Why is a random UUID PK costly in InnoDB specifically?",
            "options": [
              "UUIDs are illegal",
              "Clustered B-tree inserts fragment, and every secondary index stores the wide PK",
              "It disables MVCC",
              "It breaks replication"
            ],
            "answer": 1,
            "why": "Table is the PK B-tree; random inserts split pages everywhere and secondary indexes carry the PK."
          },
          {
            "q": "Checkpoint p99 spikes every 5 minutes. First tuning move?",
            "options": [
              "Disable checkpoints",
              "Spread checkpoint writes over the interval and size WAL/redo for write rate",
              "Add indexes",
              "Restart nightly"
            ],
            "answer": 1,
            "why": "Smoothing flush I/O removes the spike; disabling durability is not a tuning option."
          }
        ]
      },
      {
        "id": "m17l4",
        "title": "Query Optimizer Deep Dive and HTAP / NewSQL",
        "mins": 12,
        "goal": "Read a plan, spot cardinality estimation errors, and judge when HTAP or NewSQL earns its complexity.",
        "tanglish": "Optimizer statistics vechi guess pannum; guess thappuna plan-um thappu.",
        "body": [
          "A cost-based optimizer does not know the future; it estimates. For each possible plan — join order, join method, index or scan — it estimates rows and cost from statistics, then picks the cheapest estimate. When estimates are wrong, the chosen plan can be 100x slower than the best plan, and the SQL looks innocent.",
          "## Statistics, histograms, cardinality errors",
          "Analyzers collect per-column statistics: distinct count, null fraction, most-common values, and histograms of value distribution. Cardinality estimation multiplies selectivities assuming columns are independent — the classic failure. Filtering city = 'Chennai' (1 percent) AND state = 'Tamil Nadu' (1 percent) estimates 0.01 percent, but the true answer is 1 percent because the columns are perfectly correlated: a 100x underestimate. Errors multiply across joins; a 10x error at each of 4 joins is a 10,000x error in final row estimate, flipping join methods and orders. Fixes: extended statistics on correlated columns, fresher ANALYZE after bulk loads, and rewriting predicates the optimizer can reason about (no functions wrapping indexed columns).",
          "## Join methods and plan flips",
          "- Nested loop: for each outer row, probe inner (ideally via index). Superb when outer is tiny (10 rows), catastrophic when outer is 10 million.",
          "- Hash join: build hash table on smaller side, probe with larger. Great for big unsorted joins, needs memory; spilling to disk hurts.",
          "- Merge join: both sides sorted (or sorted by the engine), single pass. Great when indexes already provide order.",
          "A plan flip happens when data grows past a threshold and the optimizer switches methods — a query running 200 ms for months suddenly takes 40 seconds after a bulk load, with no code change. Defences: monitor plan changes, keep statistics fresh, set sane work_mem so hash joins do not spill, and use hints or plan guides sparingly as a pinned last resort, with an expiry review date — a hint that saved you at 1 million rows can strangle you at 100 million.",
          "## HTAP and NewSQL",
          "HTAP (hybrid transactional/analytical processing) serves OLTP and OLAP from one system, usually with row storage for transactions plus a columnar replica maintained in near-real-time (TiDB with TiFlash, SingleStore, AlloyDB columnar engine). It removes ETL lag but couples analytical scans to transactional resources unless isolation is engineered. NewSQL (CockroachDB, Spanner, TiDB, YugabyteDB) gives distributed SQL with ACID across nodes: data sharded into ranges, each range replicated with Raft/Paxos consensus, distributed transactions via two-phase commit with timestamps. You gain horizontal write scale and multi-region survival; you pay consensus latency on writes, operational complexity, and weaker performance than single-node Postgres for joins that cross ranges."
        ],
        "example": "A dashboard query joined orders (80M rows) to customers with filters on city and state. Estimated rows: 800. Actual: 96,000, because city and state are correlated. The optimizer chose nested loop with index probes: 96,000 random lookups, 38 seconds. Adding extended statistics on (city, state) corrected the estimate to ~90,000, the plan flipped to hash join, and the query ran in 0.9 seconds. No index was added; the estimate was the bug.",
        "table": {
          "head": [
            "Join method",
            "Best when",
            "Fails when",
            "Needs"
          ],
          "rows": [
            [
              "Nested loop",
              "Outer side tiny, inner indexed",
              "Outer side large",
              "Index on inner join key"
            ],
            [
              "Hash join",
              "Both sides large, unsorted",
              "Build side exceeds memory, spills",
              "work_mem sized to build side"
            ],
            [
              "Merge join",
              "Inputs already sorted",
              "Sorting both sides is expensive",
              "Sorted indexes or cheap sort"
            ]
          ]
        },
        "code": "-- Diagnose estimate vs actual, then fix statistics\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM orders o JOIN customers c ON c.id = o.customer_id\nWHERE c.city = 'Chennai' AND c.state = 'Tamil Nadu';\n-- rows=800 (estimated) vs actual rows=96000 -> estimation error\n\nCREATE STATISTICS stat_city_state (dependencies, mcv)\n  ON city, state FROM customers;\nANALYZE customers;",
        "mistakes": [
          "Adding indexes blindly when the real problem is a 100x cardinality underestimate.",
          "Pinning hints forever; the pinned plan becomes the slowest plan as data grows.",
          "Adopting NewSQL for a workload one Postgres node handles, paying consensus latency for scale you do not need."
        ],
        "architect": "Architect decision: read EXPLAIN ANALYZE looking first at estimated vs actual rows; fix statistics before touching indexes or hints. Choose HTAP when analytical freshness on transactional data is worth coupling the workloads, NewSQL when write scale or multi-region ACID is a proven requirement with numbers attached. Single-node Postgres to its real limits is an architecture, not a failure.",
        "quiz": [
          {
            "q": "Estimated 800 rows, actual 96,000, nested loop chosen, query 38s. Root cause?",
            "options": [
              "Missing index",
              "Cardinality underestimate from correlated columns",
              "Disk too slow",
              "Too many columns"
            ],
            "answer": 1,
            "why": "Independence assumption on city/state understated rows 100x, flipping the join choice."
          },
          {
            "q": "Hash join suddenly spills and slows 20x after data growth. Likely lever?",
            "options": [
              "work_mem / memory for build side, or plan change",
              "More replicas",
              "Disable statistics",
              "Smaller page size"
            ],
            "answer": 0,
            "why": "Build side outgrew memory; spilling to disk destroys hash join performance."
          },
          {
            "q": "NewSQL (CockroachDB/Spanner style) mainly buys what, at what cost?",
            "options": [
              "Free scale, no cost",
              "Distributed ACID and write scale, paid in consensus latency and complexity",
              "Faster single-node joins",
              "No need for indexes"
            ],
            "answer": 1,
            "why": "Raft-replicated ranges plus distributed transactions trade latency/complexity for scale."
          }
        ]
      }
    ]
  },
  {
    "id": "m18",
    "num": 18,
    "title": "Modern Data Platform",
    "tagline": "Lakehouse, streaming, events and ML data — one platform",
    "icon": "⬢",
    "lessons": [
      {
        "id": "m18l1",
        "title": "Lakehouse Table Formats: Iceberg, Delta Lake and Hudi",
        "mins": 12,
        "goal": "Get ACID, time travel and schema evolution on cheap object storage without a warehouse lock-in.",
        "tanglish": "Object storage cheap, aana table format dhaan adha database maari aakkum.",
        "body": [
          "Object storage (S3/GCS/Azure Blob) is cheap and durable but dumb: it stores files, knows nothing of tables, transactions or schemas. A lakehouse table format — Apache Iceberg, Delta Lake, Apache Hudi — adds a metadata layer over Parquet/ORC files so many engines (Spark, Trino, Flink, DuckDB) see one ACID table.",
          "## How ACID works on files",
          "The format keeps a manifest of which data files belong to each table snapshot. A write creates new files, then atomically swaps the metadata pointer to a new snapshot (compare-and-swap on the catalog). Readers see either the old snapshot or the new one, never a half-written mix. Failed jobs leave orphan files that cleanup removes; they were never visible. Iceberg tracks files in manifest lists per snapshot; Delta uses a transaction log of JSON/Parquet entries; Hudi uses a timeline of instants. Same idea, different bookkeeping.",
          "## Snapshots, time travel, evolution",
          "- Time travel: query the table as of snapshot or timestamp — 'what did revenue look like before Tuesday's bad load?' becomes a query, not a restore project.",
          "- Schema evolution: add/rename/drop columns by metadata change; old files keep old layout, readers reconcile. Iceberg tracks columns by ID, so renames are safe; name-based formats can break on rename.",
          "- Partition evolution: change partitioning (e.g. day to hour) without rewriting history; new data uses the new scheme, queries prune both correctly. Iceberg does this natively; others historically required rewrites.",
          "- Hidden partitioning: partition by day(created_at) while users filter on created_at; no need to know the partition column name.",
          "## The small-files problem and compaction",
          "Streaming or frequent micro-batch writes create thousands of tiny files: 10,000 files of 1 MB scan far slower than 100 files of 100 MB, because every file costs a list/open/read round trip and kills compression. Maintenance jobs compact small files into target-size files (128-512 MB), expire old snapshots (keeping, say, 7 days for time travel), and remove orphans. Budget this as a standing cost: a table written every minute needs hourly compaction, forever. Also watch delete handling: merge-on-read formats write delete files and apply them at read time (fast writes, slower reads until compaction); copy-on-write rewrites affected files at write time (slower writes, fast reads)."
        ],
        "example": "A retail lakehouse ingests orders every 2 minutes into an Iceberg table: 720 commits/day, each adding ~40 small files — 28,800 files/day. Queries degraded from 4 seconds to 55 seconds in a week. Fix: hourly compaction to 256 MB files, snapshot expiry at 7 days, and partition evolution from day to hour for the peak season without rewriting 2 years of history. Query time returned to 3-5 seconds; storage cost stayed object-storage cheap at roughly one tenth of warehouse-managed storage for the same 40 TB.",
        "table": {
          "head": [
            "Feature",
            "Iceberg",
            "Delta Lake",
            "Hudi"
          ],
          "rows": [
            [
              "Metadata",
              "Manifest lists + snapshots",
              "Transaction log",
              "Timeline of instants"
            ],
            [
              "Schema evolution",
              "Column IDs, safe renames",
              "Supported, name-based roots",
              "Supported"
            ],
            [
              "Partition evolution",
              "Native, no rewrite",
              "Limited / rewrite historically",
              "Limited"
            ],
            [
              "Upserts",
              "Merge-on-read or copy-on-write",
              "Merge into, deletion vectors",
              "Copy-on-write / merge-on-read"
            ],
            [
              "Sweet spot",
              "Multi-engine open lakehouse",
              "Spark/Databricks-centric",
              "Incremental upsert-heavy ingestion"
            ]
          ]
        },
        "code": "-- Iceberg: time travel and maintenance (Spark SQL style)\nSELECT count(*) FROM orders\nFOR SYSTEM_TIME AS OF TIMESTAMP '2026-12-30 00:00:00';\n\n-- Evolve partitioning without rewriting history\nALTER TABLE orders ADD PARTITION FIELD hours(created_at);\n\n-- Compact small files, expire old snapshots\nCALL system.rewrite_data_files('orders', options => map('target-file-size-bytes','268435456'));\nCALL system.expire_snapshots('orders', TIMESTAMP '2026-12-24 00:00:00');",
        "mistakes": [
          "Writing micro-batches for months with no compaction, then blaming the query engine for slow scans.",
          "Expiring snapshots aggressively and discovering time travel / rollback no longer reaches the bad load.",
          "Partitioning by a high-cardinality column like user_id, creating millions of tiny partitions."
        ],
        "architect": "Architect decision: choose the format by engine ecosystem and evolution needs — Iceberg for multi-engine openness and partition evolution, Delta where Databricks/Spark dominates, Hudi for upsert-heavy incremental pipelines. Whichever you pick, compaction, snapshot expiry and orphan cleanup are scheduled platform jobs with owners and alerts, not optional hygiene.",
        "quiz": [
          {
            "q": "How does a lakehouse commit stay atomic on object storage?",
            "options": [
              "Locking all files",
              "Writing new files then atomically swapping the metadata snapshot pointer",
              "Renaming the bucket",
              "Pausing readers"
            ],
            "answer": 1,
            "why": "Readers follow the snapshot pointer; uncommitted files are invisible orphans."
          },
          {
            "q": "Queries slow down after weeks of 2-minute micro-batch writes. First suspect?",
            "options": [
              "Too much data",
              "Small-files problem; needs compaction",
              "Wrong SQL dialect",
              "Object storage is down"
            ],
            "answer": 1,
            "why": "Thousands of tiny files add per-file overhead and hurt compression."
          },
          {
            "q": "Partition evolution in Iceberg lets you do what?",
            "options": [
              "Delete old data",
              "Change partition scheme for new data without rewriting history",
              "Skip compaction",
              "Avoid schemas"
            ],
            "answer": 1,
            "why": "Old and new schemes coexist; pruning handles both."
          }
        ]
      },
      {
        "id": "m18l2",
        "title": "Streaming Architecture: Kafka, Exactly-Once and Watermarks",
        "mins": 12,
        "goal": "Design partitioned streams with correct delivery semantics and honest handling of late data.",
        "tanglish": "Event late-a vandhaalum, duplicate vandhaalum, result correct-a irukkanum.",
        "body": [
          "Streaming processes data as it arrives instead of in nightly batches. Kafka is the usual backbone: producers append events to topics, topics split into partitions for parallelism, consumers read in groups. The design details decide whether numbers are right or merely fast.",
          "## Partitions, consumer groups, offsets",
          "A partition is an ordered, append-only log; ordering is guaranteed only within a partition, so the partition key decides what stays ordered — key by user_id and that user's events stay in sequence, spread across partitions by hash. A consumer group splits partitions among its members: 24 partitions allow at most 24 active consumers in a group; a 25th sits idle. Each consumer tracks offsets (its position per partition); committing offsets is how progress is recorded, and the gap between processing and offset commit is where duplicates or loss are born. Partition count is hard to change later without breaking key ordering, so size for growth: throughput per partition is often roughly 10-50 MB/s, and key skew (one celebrity key) can overload a single partition regardless of count.",
          "## Delivery semantics and exactly-once",
          "- At-most-once: commit offset before processing; crashes lose data. Rarely acceptable.",
          "- At-least-once: process, then commit; crashes replay, so duplicates happen. Default sane choice with idempotent consumers.",
          "- Exactly-once: end-to-end guarantee that each event affects results once. Kafka supports it inside Kafka-to-Kafka processing: idempotent producers (broker deduplicates retries by producer ID + sequence number) plus transactions that atomically write output records and commit input offsets together. The moment output leaves Kafka (a database, an API), exactly-once needs the sink to cooperate: idempotent upserts keyed by event ID, or transactional writes. Marketing says exactly-once; architecture says exactly-once within a stated boundary.",
          "## Watermarks and late data",
          "Event time (when it happened) differs from processing time (when you saw it): a phone offline for 3 hours uploads events late. Windowed aggregations (revenue per hour) need a rule for when a window is complete: a watermark declares 'events older than T are not expected', typically max event time seen minus allowed lateness, e.g. 10 minutes. Events arriving after the watermark are late: drop them, send to a side output for correction, or allow updates to already-emitted results. Each choice is a business decision: billing can wait and correct; fraud alerts cannot.",
          "## Stream-table duality",
          "A table is the current state; a stream is the changelog of that state. Kafka Streams and Flink exploit this: aggregating a stream materialises a table (state store), and a table's updates form a stream. Joins become stream-table lookups (enrich each order event with current customer state) or stream-stream windowed joins. State stores need changelog topics for recovery, and state size (millions of keys) becomes a capacity planning item, not a surprise."
        ],
        "example": "A payments platform processes 30,000 events/second across 48 partitions keyed by account_id. A consumer deploy restarts members; without idempotency, replayed events double-counted 1.4 million rupees in a test. Fixes: idempotent producer enabled, consumer writes use upsert keyed by event_id, offsets committed in the same database transaction as results. Watermark set to 15 minutes: 99.2 percent of events arrive within it; the remaining 0.8 percent go to a late-events topic feeding a correction job, so hourly revenue is final after 15 minutes and restated only by explicit corrections.",
        "table": {
          "head": [
            "Semantic",
            "How",
            "Failure result",
            "Use when"
          ],
          "rows": [
            [
              "At-most-once",
              "Commit before process",
              "Data loss",
              "Metrics you can drop"
            ],
            [
              "At-least-once",
              "Process then commit",
              "Duplicates on replay",
              "Default, with idempotent sink"
            ],
            [
              "Exactly-once (Kafka)",
              "Idempotent producer + transactions",
              "No dup/loss inside Kafka boundary",
              "Kafka-to-Kafka pipelines"
            ],
            [
              "Exactly-once (end-to-end)",
              "Above + transactional/idempotent sink",
              "No dup effect anywhere",
              "Money, billing"
            ]
          ]
        },
        "code": "-- Kafka producer: idempotence + transactions (config sketch)\nenable.idempotence=true\ntransactional.id=payments-producer-1\nacks=all\n\n-- Consumer side: make the sink idempotent\nINSERT INTO processed_events (event_id, amount)\nVALUES ('evt-9182', 49900)\nON CONFLICT (event_id) DO NOTHING;  -- replay is harmless",
        "mistakes": [
          "Claiming exactly-once while the sink is a plain INSERT with no idempotency key.",
          "Keying partitions by a low-cardinality field like country, creating one giant hot partition.",
          "Setting watermark to zero and silently dropping every late event from offline devices."
        ],
        "architect": "Architect decision: default to at-least-once delivery with idempotent consumers; buy exactly-once only inside boundaries you can name and test with kill-and-replay drills. Size partitions for peak throughput and consumer parallelism, choose the key for ordering plus spread, and write the late-data policy (watermark, side output, corrections) as a business rule with an owner.",
        "quiz": [
          {
            "q": "24 partitions, consumer group grows to 30 members. Result?",
            "options": [
              "30x parallelism",
              "6 consumers idle; max parallelism is 24",
              "Partitions auto-split",
              "Ordering improves"
            ],
            "answer": 1,
            "why": "A partition is consumed by one group member at a time."
          },
          {
            "q": "Exactly-once from Kafka into Postgres requires what extra?",
            "options": [
              "Bigger partitions",
              "Idempotent or transactional sink keyed by event ID",
              "Faster network",
              "More brokers"
            ],
            "answer": 1,
            "why": "Kafka transactions cannot atomically commit an external database write."
          },
          {
            "q": "Watermark of 15 minutes means what for an event arriving 1 hour late?",
            "options": [
              "It is processed as on time",
              "It is late: dropped, side-output, or handled as correction per policy",
              "Kafka rejects it",
              "Offsets reset"
            ],
            "answer": 1,
            "why": "Windows past the watermark are closed; late handling is an explicit policy."
          }
        ]
      },
      {
        "id": "m18l3",
        "title": "CDC, Transactional Outbox, Event Sourcing, CQRS and Sagas",
        "mins": 12,
        "goal": "Move changes out of databases reliably and coordinate multi-service transactions without a global lock.",
        "tanglish": "Database change veliya poganum, aana oru change-um miss aaga koodadhu, duplicate-um prachanai illa.",
        "body": [
          "Systems must share changes: search indexes, caches, warehouses and other services all need to know an order was placed. The naive dual-write — update database, then publish event — fails when the process crashes between the two, leaving systems permanently disagreed. Three patterns fix this properly.",
          "## CDC with Debezium",
          "Change data capture reads the database transaction log (Postgres WAL, MySQL binlog) and streams every insert/update/delete as an event, in commit order, without touching application code. Debezium is the standard open-source CDC connector into Kafka. Strengths: captures everything including changes by other tools, low latency (often under 1 second), no dual-write. Costs: events mirror table shape, not business meaning ('row updated' vs 'order shipped'); schema changes must be managed; initial snapshot of a 500 GB table takes planning; log retention must cover connector downtime or you re-snapshot.",
          "## Transactional outbox",
          "The application writes business data and an event row into an outbox table in the same local transaction; a relay (polling publisher or CDC on the outbox table) publishes events to Kafka and marks them sent. Atomicity is guaranteed by the local transaction; delivery is at-least-once, so consumers deduplicate by event ID. Events carry business meaning and versioned schemas. Cost: application code must write outbox rows, and ordering is per aggregate unless you add sequencing. Outbox plus CDC relay is the most common production combination.",
          "## Event sourcing and CQRS",
          "Event sourcing stores every state change as an immutable event ('OrderPlaced', 'PaymentCaptured', 'OrderShipped'); current state is derived by replaying events, with snapshots every N events for speed. You gain a perfect audit trail and the ability to build new views from history; you pay in schema evolution of old events, replay time, and query difficulty — which is why CQRS pairs with it: commands write events, queries read purpose-built projections (read models) updated asynchronously. Eventual consistency between write and read sides must be designed into the UX ('your order is being processed'). Use event sourcing where history is the product (ledger, audit, bookings); it is overkill for a settings page.",
          "## Sagas: distributed transactions without 2PC",
          "A saga splits a multi-service transaction into local steps, each with a compensating action that undoes it semantically: reserve stock (compensate: release stock), charge payment (compensate: refund), book courier (compensate: cancel booking). Choreography: services react to each other's events — simple to start, hard to trace when 8 services chain reactions. Orchestration: a coordinator (e.g. Temporal workflow) drives steps explicitly — visible state, timeouts and retries in one place, at the cost of running the orchestrator. Either way, compensations are business operations, not rollbacks: a refund is a new transaction the customer sees, and some steps (email sent) cannot be compensated, only followed up."
        ],
        "example": "An e-commerce checkout spans order, inventory, payment and courier services. Dual-write bugs caused 300 orders/month paid but never shipped. Redesign: order service writes order + outbox event atomically; Debezium relays outbox to Kafka; a Temporal-orchestrated saga reserves stock, charges payment, books courier, with compensations release/refund/cancel and a 10-minute timeout per step. Result: zero paid-not-shipped orders in 6 months; failed sagas complete compensation in under 2 minutes and are visible in one workflow history instead of 4 service logs.",
        "table": {
          "head": [
            "Pattern",
            "Guarantee",
            "Event meaning",
            "Main cost"
          ],
          "rows": [
            [
              "CDC (Debezium)",
              "All committed changes, in order",
              "Table row change",
              "Schema/log operations, snapshots"
            ],
            [
              "Transactional outbox",
              "Atomic with business write",
              "Business event",
              "App code writes outbox; dedupe needed"
            ],
            [
              "Event sourcing",
              "Full immutable history",
              "Domain events",
              "Replay, evolution, projections"
            ],
            [
              "Saga",
              "Eventual multi-service atomicity",
              "Steps + compensations",
              "Compensation design, visibility"
            ]
          ]
        },
        "code": "-- Transactional outbox: one local transaction, no dual-write\nBEGIN;\nINSERT INTO orders (id, customer_id, total) VALUES (1001, 77, 49900);\nINSERT INTO outbox (aggregate_id, event_type, payload)\nVALUES (1001, 'OrderPlaced', '{\"order_id\":1001,\"total\":49900}');\nCOMMIT;  -- relay publishes to Kafka, consumers dedupe by event id",
        "mistakes": [
          "Dual-writing to database and Kafka and hoping crashes never land between the two writes.",
          "Event-sourcing every CRUD table, then drowning in projections for data nobody audits.",
          "Designing saga steps without compensations, so a mid-flow failure strands money or stock."
        ],
        "architect": "Architect decision: outbox for business events you publish, CDC for replication and warehouse ingestion, event sourcing only where history itself has value, sagas with orchestration once steps exceed three or need timeouts and visibility. Every pattern here delivers at-least-once; idempotent consumers keyed by event ID are not optional decoration, they are the design.",
        "quiz": [
          {
            "q": "Crash between DB commit and Kafka publish in dual-write causes what?",
            "options": [
              "Nothing",
              "Systems permanently disagree: data changed, event never sent",
              "Automatic retry fixes it",
              "Kafka rolls back the DB"
            ],
            "answer": 1,
            "why": "No atomicity across two systems without outbox/CDC."
          },
          {
            "q": "CDC event says row updated, status 3 to 4. Main weakness vs outbox event?",
            "options": [
              "Slower",
              "Mirrors table shape, not business meaning; consumers must interpret codes",
              "Loses ordering",
              "Needs dual-write"
            ],
            "answer": 1,
            "why": "CDC captures storage changes; outbox carries domain intent."
          },
          {
            "q": "Saga step 'charge payment' succeeded, courier booking failed permanently. Correct response?",
            "options": [
              "Rollback the payment transaction",
              "Run compensating action: refund as a new business transaction",
              "Delete the order row",
              "Retry forever"
            ],
            "answer": 1,
            "why": "Compensations undo semantically; distributed rollback does not exist here."
          }
        ]
      },
      {
        "id": "m18l4",
        "title": "Data Mesh, Contracts, Semantic Layer, Feature Stores, Vector and Specialised DBs",
        "mins": 12,
        "goal": "Scale ownership and meaning across teams, serve ML features without skew, and choose vector/graph/time-series stores by query shape.",
        "tanglish": "Team periyaana, data ownership-um meaning-um pirinju pogum; contract dhaan kaappathum.",
        "body": [
          "At 5 teams, a central data team works. At 50 teams, it becomes the bottleneck and nobody trusts tables they did not build. The modern platform answer is as much organisational as technical.",
          "## Data mesh and data contracts",
          "Data mesh: domain teams own their data products (orders team owns the orders dataset) with platform-provided self-service tooling, federated governance (global rules, local ownership), and data treated as a product with consumers, SLAs and documentation. A data contract makes ownership enforceable: schema, semantics, freshness SLA, quality checks and versioning agreed between producer and consumers, tested in CI so a breaking change fails the producer's build, not the consumer's dashboard at 9 AM. Without contracts, mesh is just distributed chaos; without platform tooling, contracts are paperwork.",
          "## Semantic / metrics layer",
          "Revenue defined 14 ways in 14 dashboards is a meaning problem, not a SQL problem. A semantic layer (dbt Semantic Layer, Cube, LookML) defines metrics once — revenue = sum of paid orders minus refunds, by order date — and every BI tool and API queries that definition. Dimensions, measures and joins are declared centrally; generated SQL is consistent everywhere. Cost: another layer to model and govern, and ad-hoc questions outside defined metrics still need raw access.",
          "## Feature store and ML data",
          "ML models train on historical features and predict on live features; if the two computations differ, training-serving skew silently destroys accuracy. A feature store computes features once and serves both: offline store (warehouse/lakehouse) for training sets, online store (Redis/DynamoDB, low-latency key-value) for serving, with point-in-time joins for training data — joining the feature value as it was at prediction time, not today's value. Leakage example: training with 'customer lifetime spend' computed including purchases after the label date inflates offline accuracy to 0.95 AUC and production delivers 0.71. Point-in-time correctness is the feature store's core value, not storage.",
          "## Vector DBs, embeddings and RAG data architecture",
          "Embeddings turn text/images into vectors (e.g. 768 or 1,536 dimensions) where similar meaning means nearby points. RAG architecture: chunk documents (say 500-1,000 tokens with overlap), embed chunks, index vectors, retrieve top-k by similarity, rerank, and ground the LLM answer in retrieved text with citations. ANN indexes trade recall for speed: HNSW builds a navigable graph (fast queries, high memory, ~1.5x raw vector size); IVF partitions vectors into clusters and searches few clusters (less memory, tunable recall via probes). Hybrid search combines vector similarity with keyword BM25, because exact terms (product codes, names) are where pure vectors fail. Data architecture questions dominate: chunking strategy, metadata filters (tenant, date, permissions — filter before retrieval, not after, or you leak across tenants), re-embedding cost when models change (10M chunks re-embedded is a batch job with a bill), and evaluation sets to measure recall.",
          "## Graph and time-series: choose by query shape",
          "Graph DBs (Neo4j, Neptune) shine when queries traverse relationships of variable depth: fraud rings (accounts sharing devices within 3 hops), recommendations, dependency impact. In SQL, each hop is a join and variable depth is painful; in a graph it is a traversal. Time-series DBs (TimescaleDB, InfluxDB, ClickHouse for metrics) optimise append-heavy timestamped data: time partitioning, delta-of-delta timestamp compression, downsampling/retention policies (raw 7 days, 1-minute rollups 90 days, hourly forever). Choosing rule: if the dominant query is 'traverse relationships' pick graph; 'aggregate over time windows at high ingest' pick time-series; 'filter and join business records' stay relational; 'find semantically similar' add vectors — often as an extension (pgvector) before a separate database."
        ],
        "example": "A fintech with 40 teams had 14 revenue definitions and a fraud model suffering skew. Platform moves: data contracts in CI for the 30 core datasets (breaking changes caught pre-merge), semantic layer defining revenue/churn once for BI and APIs, feature store with point-in-time joins (offline AUC 0.93, production 0.91 — skew mostly gone, versus 0.95/0.71 before). Fraud investigation moved to a graph DB: 3-hop shared-device queries dropped from 45-second recursive SQL to 80 ms traversals. Support search added hybrid vector+keyword RAG over 2M help chunks with tenant metadata filtering before retrieval.",
        "table": {
          "head": [
            "Need",
            "Choose",
            "Watch out"
          ],
          "rows": [
            [
              "Domain ownership at scale",
              "Data mesh + contracts",
              "Needs platform tooling, not just renaming teams"
            ],
            [
              "One metric definition",
              "Semantic layer",
              "Model governance effort"
            ],
            [
              "ML features train = serve",
              "Feature store, point-in-time joins",
              "Leakage if timestamps ignored"
            ],
            [
              "Semantic search / RAG",
              "Vector index HNSW/IVF + hybrid BM25",
              "Chunking, tenant filters, re-embedding cost"
            ],
            [
              "Relationship traversal",
              "Graph DB",
              "Poor fit for bulk aggregation"
            ],
            [
              "High-ingest time data",
              "Time-series DB",
              "Cardinality explosion from tags"
            ]
          ]
        },
        "code": "-- Data contract sketch: producer CI enforces this\ncontract: orders_v2\nowner: orders-team\nsla: { freshness_minutes: 15, completeness: 0.999 }\nschema:\n  order_id: { type: bigint, primary_key: true }\n  total_paise: { type: bigint, minimum: 0 }\n  status: { type: string, enum: [placed, paid, shipped, cancelled] }\nbreaking_change: requires new major version + consumer sign-off",
        "mistakes": [
          "Renaming teams 'mesh' with no contracts, platform tooling or SLAs — distributed chaos with new vocabulary.",
          "Training ML on features computed with future data, then wondering why production accuracy collapses.",
          "Retrieving vectors first and filtering tenant permissions after, leaking other tenants' documents into answers."
        ],
        "architect": "Architect decision: invest in contracts and semantics before more pipelines; meaning and ownership are the scaling bottleneck, not compute. Add specialised stores only when query shape demands it, with the exit cost stated — every extra database is backups, security, on-call and a sync pipeline. A vector extension in your existing Postgres beats a new vector database until scale proves otherwise.",
        "quiz": [
          {
            "q": "Model: offline AUC 0.95, production 0.71. Most likely data cause?",
            "options": [
              "Model too small",
              "Training-serving skew / leakage from non-point-in-time features",
              "Too much training data",
              "GPU shortage"
            ],
            "answer": 1,
            "why": "Features at training used information unavailable at prediction time."
          },
          {
            "q": "RAG over multi-tenant documents: permission filtering must happen when?",
            "options": [
              "After generating the answer",
              "Before/during retrieval, as metadata filter on the index",
              "In the prompt only",
              "Never, embeddings hide data"
            ],
            "answer": 1,
            "why": "Post-filtering can leak other tenants' chunks into context and citations."
          },
          {
            "q": "Fraud query: accounts connected within 3 hops via shared devices. Best fit?",
            "options": [
              "Time-series DB",
              "Graph DB traversal",
              "Columnar warehouse",
              "Key-value store"
            ],
            "answer": 1,
            "why": "Variable-depth relationship traversal is the graph DB's home ground."
          }
        ]
      }
    ]
  }
];
