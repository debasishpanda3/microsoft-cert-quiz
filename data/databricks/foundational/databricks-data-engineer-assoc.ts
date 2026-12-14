import { Question } from '@/types';

export const databricksDataEngineerAssocQuestions: Question[] = [
  {
    id: 'db-de-001',
    type: 'single-choice',
    topic: 'Lakehouse Architecture & Delta Lake',
    question: 'Which core guarantee does Delta Lake provide over standard Apache Parquet data lakes when multiple workers write and read concurrently?',
    options: [
      'ACID transactions via a write-ahead transaction log (_delta_log)',
      'Sub-millisecond key-value lookups using Redis caching',
      'Automatic conversion of all JSON payloads to Avro format',
      'Elimination of Apache Spark cluster executor overhead',
    ],
    correctAnswer: 0,
    explanation:
      'Delta Lake provides full ACID transactions (Atomicity, Consistency, Isolation, Durability) backed by a JSON-based transaction log stored in the `_delta_log/` directory, preventing dirty reads and partial file writes during concurrent operations.',
  },
  {
    id: 'db-de-002',
    type: 'single-choice',
    topic: 'Medallion Architecture',
    question: 'In the Databricks Medallion Architecture, what is the primary role of the Silver table layer?',
    options: [
      'Raw, unprocessed append-only staging of source telemetry',
      'Enriched, cleaned, transformed, and matched data with schema enforcement',
      'Aggregate business-level reporting tables optimized for BI tools and executive dashboards',
      'Archival cold storage on AWS S3 Glacier or Azure Blob Archive',
    ],
    correctAnswer: 1,
    explanation:
      'In the Medallion Architecture: Bronze is raw append-only ingestion; Silver provides cleaned, filtered, enriched, and validated data with unified schemas; Gold delivers aggregated, business-ready models optimized for BI and analytics.',
  },
  {
    id: 'db-de-003',
    type: 'single-choice',
    topic: 'Delta Live Tables (DLT)',
    question: 'When defining a Delta Live Tables (DLT) pipeline in Python, which decorator is used to declare an incremental streaming table?',
    options: [
      '@dlt.table',
      '@dlt.view',
      '@dlt.streaming_table',
      '@dlt.incremental_view',
    ],
    correctAnswer: 0,
    explanation:
      'In DLT, `@dlt.table` is used to define live tables. When combined with `spark.readStream`, it creates an incremental streaming table that continuously ingests new records without re-processing entire historical partitions.',
  },
  {
    id: 'db-de-004',
    type: 'single-choice',
    topic: 'Unity Catalog Governance',
    question: 'What is the standard 3-level namespace hierarchy used by Databricks Unity Catalog for data asset governance?',
    options: [
      'Workspace.Cluster.Database',
      'Catalog.Schema (Database).Table (or View/Volume)',
      'Organization.Account.Warehouse',
      'Region.StorageAccount.Container',
    ],
    correctAnswer: 1,
    explanation:
      'Databricks Unity Catalog organizes all securable data assets into a 3-level namespace: `catalog.schema.table` (e.g., `prod_catalog.marketing_schema.customer_events`).',
  },
  {
    id: 'db-de-005',
    type: 'single-choice',
    topic: 'Delta Lake Optimization',
    question: 'Which Delta Lake command reorganizes small data files into larger 1GB files and colocates related multidimensional data along specified columns?',
    options: [
      'VACUUM table_name RETAIN 0 HOURS',
      'OPTIMIZE table_name ZORDER BY (col1, col2)',
      'REORG TABLE table_name COMPACT',
      'ANALYZE TABLE table_name COMPUTE STATISTICS',
    ],
    correctAnswer: 1,
    explanation:
      'The `OPTIMIZE table_name ZORDER BY (col1, col2)` command compacts small files into optimal file sizes (~1GB) and applies Z-Ordering multidimensional clustering to dramatically speed up query filter performance via data skipping.',
  },
  {
    id: 'db-de-006',
    type: 'single-choice',
    topic: 'Structured Streaming & Auto Loader',
    question: 'Which Databricks ingestion technology uses cloud notification services (SNS/SQS or Azure Event Grid) to scale to millions of new files per day incrementally?',
    options: [
      'Databricks Auto Loader (`cloudFiles`)',
      'Databricks Copy Into',
      'Apache Sqoop',
      'Delta Lake Time Travel',
    ],
    correctAnswer: 0,
    explanation:
      'Databricks Auto Loader (`format("cloudFiles")`) provides scalable file notification mode using cloud queues (AWS SQS, Azure Event Grid) to detect and ingest millions of newly landed cloud storage files efficiently without directory polling.',
  },
  {
    id: 'db-de-007',
    type: 'single-choice',
    topic: 'Delta Time Travel',
    question: 'How can an engineer query a Delta table as it existed exactly at version 5 or at a specific timestamp in SQL?',
    options: [
      'SELECT * FROM delta_table VERSION AS OF 5 (or TIMESTAMP AS OF "2026-01-01")',
      'SELECT * FROM delta_table RESTORE 5',
      'SELECT * FROM delta_table SNAPSHOT(5)',
      'SELECT * FROM delta_table HISTORY 5',
    ],
    correctAnswer: 0,
    explanation:
      'Delta Lake supports Time Travel querying using `VERSION AS OF <version>` or `TIMESTAMP AS OF <timestamp>` clauses in standard SQL queries.',
  },
  {
    id: 'db-de-008',
    type: 'single-choice',
    topic: 'Databricks SQL & Warehouses',
    question: 'What is the primary benefit of Databricks Serverless SQL Warehouses over standard provisioned classic clusters?',
    options: [
      'Near-instant startup in seconds, automated multi-cluster load balancing, and lower TCO',
      'Support for older Python 2.7 runtime environments',
      'Direct execution inside the client browser without cloud VM compute',
      'Elimination of all ANSI SQL syntax constraints',
    ],
    correctAnswer: 0,
    explanation:
      'Serverless SQL Warehouses start up in 2 to 5 seconds, automatically scale clusters up and down with query concurrency spikes, and eliminate idle computing costs.',
  },
  {
    id: 'db-de-009',
    type: 'single-choice',
    topic: 'Unity Catalog Volumes',
    question: 'In Databricks Unity Catalog, what is a "Volume" used for?',
    options: [
      'Governing, storing, and accessing non-tabular unstructured and semi-structured files (PDFs, images, CSVs, models)',
      'Increasing the acoustic sound volume of Databricks notifications',
      'Creating encrypted backups of entire Databricks workspaces',
      'Resizing the physical disk size of a single driver node',
    ],
    correctAnswer: 0,
    explanation:
      'Unity Catalog Volumes provide governance, access control, and lineage for non-tabular files (such as raw text, audio, images, documents, and model artifacts) located in cloud object storage.',
  },
  {
    id: 'db-de-010',
    type: 'single-choice',
    topic: 'Delta Lake VACUUM',
    question: 'What is the purpose of running `VACUUM delta_table RETAIN 168 HOURS` on a production Delta table?',
    options: [
      'Removes data files no longer referenced by the transaction log and older than the retention threshold (7 days)',
      'Deletes all user rows that have null primary keys',
      'Clears the Apache Spark execution cache from RAM',
      'Archives the entire table schema to cold tape storage',
    ],
    correctAnswer: 0,
    explanation:
      '`VACUUM` permanently deletes historical data files that are no longer referenced by the latest Delta table commit and are older than the specified retention period (default 7 days / 168 hours).',
  },
  {
    id: 'db-de-011',
    type: 'single-choice',
    topic: 'Databricks Workflows & Jobs',
    question: 'Which orchestrator feature in Databricks allows defining multi-task DAGs with parameter passing, failure retries, and conditional task runs?',
    options: [
      'Databricks Lakehouse Monitoring',
      'Databricks Workflows (Jobs Orchestration)',
      'Databricks Dashboards (Lakeview)',
      'Databricks Repos / Git Folders',
    ],
    correctAnswer: 1,
    explanation:
      'Databricks Workflows is the fully-managed orchestrator for defining multi-task Directed Acyclic Graphs (DAGs) across notebooks, Spark JARs, DLT pipelines, and SQL queries with conditional dependencies.',
  },
  {
    id: 'db-de-012',
    type: 'single-choice',
    topic: 'Streaming Watermarking',
    question: 'In Structured Streaming, why do engineers define a watermark using `.withWatermark("eventTime", "10 minutes")`?',
    options: [
      'To prevent stateful streaming aggregations from holding late-arriving event data indefinitely in memory',
      'To digitally sign each output row with a cryptographic company logo',
      'To throttle the maximum read rate of a Kafka topic',
      'To automatically convert timestamps from UTC to local timezones',
    ],
    correctAnswer: 0,
    explanation:
      'Watermarking specifies how late data can arrive before it is dropped, allowing the stateful streaming engine to clean up old aggregation state from memory.',
  },
];
