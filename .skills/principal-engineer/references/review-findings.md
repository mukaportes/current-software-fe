# Human review findings

[rollout] Build-inlined feature switches require a completed deployment and effective-path verification for activation and shutdown (tutor-admin-experience-ui PR #2421).
[validation] Individual and bulk actions must share the verified source-identity readiness rule (tutor-admin-experience-ui PR #2421).
[migrations] Build indexes on shared write-active tables concurrently in separate non-transactional migrations with bounded lock and statement timeouts (tutor-admin-experience-ui PR #2421).
[migrations] Replace CHECK constraints as NOT VALID and validate separately from the strongest-lock DDL transaction (tutor-admin-experience-ui PR #2421).
[timeouts] Bound reads after durable claims so pre-dispatch failures can release/finalize the claim (tutor-admin-experience-ui PR #2421).
[testing] Test claim-dispatch-finish orchestration, exact terminal states, preflight refusals, uncertainty, and failed finalization without retries (tutor-admin-experience-ui PR #2421).
[idempotency] A retry of a completed batch-advance HTTP request must remain bound to the same recipient and never claim the next one (tutor-admin-experience-ui PR #2424).
[permissions] Restricted tabs and deep-link resolution must use the same role predicate as the report API (tutor-admin-experience-ui PR #2424).
[privacy] Saved personal data needs approved retention, erasure, legal-hold and backup handling before create/advance enablement (tutor-admin-experience-ui PR #2424).
[performance] Erasure collision lookups need applicant-ID-leading indexes and representative EXPLAIN ANALYZE BUFFERS evidence (tutor-admin-experience-ui PR #2424).
[security] Before exposing private GraphQL publicly, verify producer authorization; admit only reviewed safe documents and strip unsigned-JWT/admin credentials (vt-apigw PR #1626).
[security] Match JSON envelope keys exactly and forward a re-encoded validated body when gateway and backend decoders differ in case sensitivity (vt-apigw PR #1626).
[serialization] Re-encoding JSON in Lua must preserve empty arrays versus empty objects; configure a dedicated cjson instance and assert the forwarded body (vt-apigw PR #1626).

[conventions][dosetune-backend] Preserve one Lambda folder/role per operation, shared event identity access, and schema/entity-derived types; justify API representation departures before implementation (PR #1).
