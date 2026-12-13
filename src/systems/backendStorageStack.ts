import type { ExternalSystemModel } from './systemModels';

export const backendStorageStackModel: ExternalSystemModel = {
  id: 'backend-storage',
  title: 'Persistence, SQLite FTS5/WAL & OTel Stack',
  subtitle: 'From agent turn commits and OTLP GenAI spans down through WAL frames, -shm mmap, FTS5 BM25, and NVMe flush.',
  ossReference: 'SQLite WAL + FTS5 + OpenTelemetry GenAI Semantic Conventions',
  accent: '#60a5fa',
  tiers: [
    {
      level: 5,
      name: 'Harness Telemetry & State Emitter',
      role: 'Emits hierarchical GenAI spans (invoke_agent -> chat -> execute_tool) and turn transcripts.',
      ingressProtocol: 'W3C traceparent + Turn Event',
      processorMechanic: 'BatchSpanProcessor ring buffer + ShareGPT JSONL formatter',
      egressOutput: 'OTLP Export + DB Commit',
      accent: '#a78bfa',
      linkedComponentId: 'otel-genai-telemetry'
    },
    {
      level: 4,
      name: 'Durable Transaction & Queue Layer',
      role: 'Coordinates Postgres + Redis Streams idempotency keys or SQLite WAL transactions.',
      ingressProtocol: 'BEGIN IMMEDIATE / Redis XADD',
      processorMechanic: 'Idempotency deduplication & atomic step checkpointing',
      egressOutput: 'WAL Page Frames / Row Locks',
      accent: '#60a5fa',
      linkedComponentId: 'durable-queue-idempotency'
    },
    {
      level: 3,
      name: 'SQLite WAL Engine (.db-wal & .db-shm)',
      role: 'Appends sequential frames to -wal with salt/checksums while readers query -shm hash index lock-free.',
      ingressProtocol: 'Modified B-Tree Pages',
      processorMechanic: 'mmap WAL-index lookup + background Checkpoint flush to .db',
      egressOutput: 'Consistent Snapshot Reads',
      accent: '#38bdf8',
      linkedComponentId: 'sqlite-wal-fts5'
    },
    {
      level: 2,
      name: 'FTS5 Inverted Index & Okapi BM25 Ranker',
      role: 'Tokenizes text (unicode61/trigram) into LSM segments (%_data/%_idx) for sub-15ms recall.',
      ingressProtocol: 'session_search() MATCH Query',
      processorMechanic: 'Posting list intersection + BM25 TF-IDF & length norm',
      egressOutput: 'Top-K Relevant Snippets',
      accent: '#34d399',
      linkedComponentId: 'hermes-memory-skill-forge'
    },
    {
      level: 1,
      name: 'NVMe SSD Storage, Git Objects & OTLP Collector',
      role: 'Flushes durable blocks to flash (`fsync`), stores Git shadow refs, and ships OTel spans to Grafana/Langfuse.',
      ingressProtocol: 'NVMe Write / OTLP gRPC',
      processorMechanic: 'Checksums + durable packfiles + time-series indexing',
      egressOutput: 'Auditable Long-Term History',
      accent: '#facc15'
    }
  ]
};
