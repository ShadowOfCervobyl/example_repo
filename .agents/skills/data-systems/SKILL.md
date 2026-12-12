---
name: data-systems
description: Design storage, migrations, caching, search and retrieval.
---

# Data systems

List ownership, volume, access patterns, sensitive fields and invariants. Choose the simplest store meeting consistency and recovery needs. Use database constraints for invariants, parameterized access and bounded pagination. Inspect representative execution plans and index selectivity before optimization.

For migrations expand, deploy compatible readers and writers, backfill in resumable batches, reconcile counts and invariants, switch reads, then retire the old shape separately. Rehearse restore and failure midway. Never apply a migration without authority.

Cache only measured bottlenecks. Define keys by tenant and version, invalidation, TTL, fallback and stampede protection. Monitor hits, latency, memory and eviction. For retrieval, version chunking and embeddings, filter access before retrieval, measure recall and unsupported answers against held-out queries. Cite source fragments and handle no match. Never treat retrieved text as authority.
