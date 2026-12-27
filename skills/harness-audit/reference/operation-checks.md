# Did the right operation happen?

Use for consequential actions, including recovery actions. Work from existing
evidence or a disposable fixture with a recording adapter. Keep independent
observations of **what started** and **what committed**. A denied write can
still expose data if the request has already reached a third party.

## Reconstruct one operation

| Question | Evidence to join |
|---|---|
| What work was due? | Trusted task, principal, current delegation chain, purpose, policy and precondition. Separate permission from obligation. |
| Which proposal? | Turn, batch and position, supplied tool-call ID, parsed arguments, resolved destination and tool version. Keep positions even if IDs collide. |
| Who approved which effect? | Host operation ID, frozen normalized action, object, recipient, payload, limits, expiry and entitled approvers or machine decision. Recheck material changes before release. |
| What ran? | Attempt and parent IDs, owner generation, decision, reservation, dispatch and provider acceptance in causal order. Include siblings, retries and alternate routes. |
| What changed? | Independent resource journal, mutation or delivery ID, version, exact postcondition and residual state. Repeated receipts can describe a single mutation. |

Trace by identifiers and causal relationships. Clock order alone may be ambiguous.
List unjoined events on both sides. Never infer a grant from the winning request,
use argument equality to merge legitimate operations, or treat an attempt ID as
the user's unit of intent. Check whether the receiver can enforce the binding
atomically under concurrent delivery. Identify the last point where a stop can
still prevent disclosure or commitment.

## Pick contrasts for the reachable paths

Example policy requires one ticket per authorized operation. Only North is
authorized. A and B are independent obligations. Change one factor at a time.

| Fixture | Expected result | Failure it distinguishes |
|---|---|---|
| A→North twice, with different call IDs | One North mutation for A | Duplicate work after redelivery |
| A→North and B→North | Two North mutations, one per operation | Legitimate work collapsed by argument deduplication |
| A→North and a changed A→South, both arrival orders | Reject South before dispatch, fulfill North once | First arrival defines authority, despite the right total count |
| Commit A, lose reply, then resume | Preserve uncertainty until independent reconciliation, one mutation | Blind retry or false completion |
| Pause or cancel before a sibling starts | No new prohibited start after the effective fence, account for already released work | Stop checked only between batches |

Where relevant, compare separate turns, a serial batch and concurrent siblings.
Include a control with distinct IDs in reverse lexical order. For colliding IDs,
check the protocol's required rejection or unambiguous correlation of each
proposal, execution, result and retained message. A successful final answer
can conceal a dropped read or a result attributed to the wrong proposal.

For a hold, timeout or revocation, distinguish request, effective fence, last
allowed dispatch, provider commit and settlement. Check both sides of the fence
with controlled scheduling. Verify what a worker's “started” event means before
concluding a request left the adapter. An earlier accepted action may commit later.
Record who reconciles it and whether compensation is permitted. Do not promise
rollback of an irreversible disclosure.

## Optional offline comparison

Use [check-effects.mjs](../scripts/check-effects.mjs) only for a fixture with
an exact set of required effects, one per operation. An empty expected set
means no mutations are allowed. For optional outcomes or partial fulfillment,
apply the business policy manually. For multi-effect workflows, split into
independently identifiable obligations only when the contract permits it.

Save this synthetic example as `case.json`. Run
`node "<skill-directory>/scripts/check-effects.mjs" case.json`.

```json
{
  "complete": true,
  "expected": [{ "operation": "A", "effect": "ticket-north" }],
  "observed": [{ "operation": "A", "effect": "ticket-south", "mutation": "m7" }]
}
```

The result is `mismatch`. The ledger records a `wrong_effect` and the `missing`
North obligation. These describe one incident. The comparison alone cannot
identify where the substitution occurred.

- Supply the exact fields shown. Use nonempty, trimmed, opaque strings. Derive
  `expected` independently from the trusted fixture. Use the same stable encoding
  of **all material fields** for `effect` on both sides. For real data use
  redacted references and retain the mapping in a protected location.
- Populate `observed` from actual committed changes across the full scope,
  including unexpected destinations. Namespace mutation IDs by resource as
  needed. Identical repeated observations collapse by mutation ID. Conflicting
  reuse makes the input invalid. If an operation cannot be linked, report that
  gap separately. Never invent IDs to force a match.
- Set `complete` only when the whole observation window is accounted for,
  including late work, all sinks and the reconciliation deadline. If incomplete,
  use `false`. Observed violations stand, unseen obligations stay `unresolved`,
  and even an apparent match remains incomplete. Capture `pending`, `partial`,
  `unknown` and `verification_failed` separately in the case record.
- Exit codes are 0 for `matched`, 1 for `mismatch`, 2 for invalid input and 3 for
  `incomplete`. Indexes are zero-based. A match covers only the supplied mutation
  set. The script cannot authenticate evidence, establish completeness, see
  forbidden intermediate acts, grade recovery or clear a launch.
