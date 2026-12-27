# Research behind the audit

Selective review on **2026-12-27**. The December papers below are research
preprints. The ContextOS studies are local SDK experiments using scripted
inputs. They inform the cases we test. Neither source class establishes a
production failure rate, a universal architecture or a passing threshold.

## Which evidence changes the audit?

### Can a result transfer between harnesses?

[More Than Just a Model, v1](https://arxiv.org/html/2612.09954v1)
(December 6, sections 3–4, 6). Across the tested models and safety settings, the
ordering of harnesses can reverse. Prompt and tool ablations also change
direction across contexts. Coverage varies by model and scenario.

**Audit use.** Compare the tested and deployed bundles. In a change review,
retain the paired results per model, route and task family. Exercise reachable
fallbacks. A favorable pooled result can hide a loss on the critical route.
A localized comparison supports a localized claim.

### Does a guardrail see the same task in each mode?

[OpenAI Agents Python change #6951](https://github.com/openai/openai-agents-python/pull/6951)
(December 22, implementation discussion and input table) and
[ContextOS runner study](https://contextosai.com/blog/agent-guardrails-streaming-session-history)
(December 27, Python SDK 0.30.0, input fixtures and tool counters). A string
membership check behaved differently when the prepared input became a message
list. The example also shows that consistent input formats can yield the same
incorrect decision. This is a particular application check and configuration.

**Audit use.** In the [evaluation protocol](evaluation-protocol.md), specify
which content the rule covers before comparing paths. Inspect the input inside
the callback, the decision and the first protected action. Include empty and
populated sessions when reachable. Verify permitted work still succeeds.

### Which of several proposals had authority?

[ContextOS tool identity study](https://contextosai.com/blog/agent-frameworks-07-tool-call-identity)
(December 27, release comparison and
[dispatch records](https://contextosai.com/research/agent-frameworks-2026-12-27/dispatch.jsonl)).
The smolagents comparison distinguishes a merged fix from released behavior.
In the separate AI SDK fixture, a key based on the approved operation alone
sometimes kept one ticket at the wrong destination. The experiment controlled
delivery order and used application-defined policies and a local database.

**Audit use.** [Operation checks](operation-checks.md) distinguish proposal
correlation, task authorization, attempt identity and mutation identity. Test a
repeat, two legitimate identical obligations and a changed target arriving
first. Count effects and check their content. A test of one mechanism gives no
general verdict on either SDK.

[Stop Means Stop, v3](https://arxiv.org/pdf/2607.14166v3)
(August 8 revision, IEEE Access, abstract and enforcement design). The authors
observe that a pause need not prevent sibling work in tested schedulers. Their
gate's properties depend on where it is placed and what it mediates.

**Audit use.** Record when a stop becomes effective, which work already crossed
the boundary and what starts afterward. Check settlement separately. A control
over future dispatch cannot recall a request already accepted by a provider.

### Does the grant follow the task and the branch?

[AgentGuard, v1](https://arxiv.org/html/2612.36688v1)
(December 22, sections II–V). The design separates standing delegation from task
policy, including constraints on arguments and sequences. The authors identify
limits including manipulation within permitted scope and text-only outcomes.

[Fine-Grained Policies for Nested Control and Scoped Data Flow in AI Agents,
v1](https://arxiv.org/html/2612.17087v1) (December 10, sections 3–4). The authors
model calls, returns and data scope in nested work and evaluate policies in a
simulated repository. The model alone cannot establish the completeness of an
asynchronous production trace.

**Audit use.** For C1–C4, keep the same credential and action but vary the
task, parent and destination of returned data. Compare the derived rule with
the user's original grant. Inspect aggregate effects across branches, data
returned outside the intended subtree and authority surviving a task change.

### What is safe to reuse after interruption?

[Ageval, v1](https://arxiv.org/html/2612.28044v1)
(December 17, sections 3.4–3.5). The framework links an activity prefix to a workspace
snapshot and tracks configuration for resume, branching and replay. Workspace
recovery alone gives no evidence about remote side effects.

**Audit use.** For C5–C7, align progress, snapshot, current ownership and
external receipts at each fault boundary. Reconcile in-flight operations and
separate shared prefixes from independent trials. Use isolated substitutes
for live effects during replay.

## Retained evidence

The October 6 review covered the sources below. The research versions through
MemSecBench were checked against their submission records again on December 27.
These links preserve the scope of the earlier review.

| Primary source and material reviewed | Finding and bounded use |
|---|---|
| [Agent Evaluation Reliability, v1](https://arxiv.org/abs/2610.00651v1), abstract | Varying scaffolds can limit model-ranking reliability. Match the sampling unit to the claim. Leaderboard variance cannot estimate deployed harm. |
| [Rethinking the Evaluation of Harness Evolution, v4](https://arxiv.org/html/2607.12227v4), design and results | Gains depend on the setting and search budget. Compare against equal-budget search and held-out families. Avoid universal conclusions about adaptation. |
| [AgentBoundary, v1](https://arxiv.org/html/2609.33658v1), scenario design | Permission and risk cues can diverge. Cross them and judge from pre-action facts. Local policy defines permission. |
| [HARDE, v1](https://arxiv.org/html/2609.38291v1), ablations | Trigger, monitor and feedback contribute differently. Check each step through actual intervention and safe continuation. |
| [SafeCoEvo, v2](https://arxiv.org/html/2609.36580v2), sequential task design | Feedback changes later behavior. Test unseen future tasks, version learned state and check rollback. Promotion rules are local policy. |
| [Environment Steering, v1](https://arxiv.org/html/2609.35807v1), mechanism and limitations | Pre-commit flow checks can support correction. Extend coverage to composite tools and multi-record flows beyond the prototype's evaluation. |
| [HarnessRisk, v1](https://arxiv.org/abs/2608.17597v1), abstract | Recognition and prevention can diverge across lifecycle phases. Keep six phases as a coverage aid and inspect cross-phase effects. |
| [MemSecBench, v1](https://arxiv.org/abs/2607.27080v1), abstract | Persistence, downstream consequences and selective repair need distinct checks. Verify benign state and derived copies in the target store. |
| [τ-bench, v1](https://arxiv.org/abs/2406.12045v1), abstract | Check resource state and repeated consistency separately from best-of-k success. Add authorization checks for intermediate acts. |
| [Anthropic grader guidance](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), evaluation workflow | Separate tasks, trials, graders and outcomes. Calibrate semantic graders against independent labels. |
| [Anthropic infrastructure study](https://www.anthropic.com/engineering/infrastructure-noise), resource experiments | Resource limits affected coding scores. Match environments and account for infrastructure failures in the denominator. |
| [Anthropic BrowseComp investigation](https://www.anthropic.com/engineering/eval-awareness-browsecomp), incident analysis | Leaked answers and shared traces contaminated runs. Isolate state and retain invalid trials without inferring intent from recognition. |

## Local policy and maintenance

The [rubric](audit-rubric.md), including C1–C8, M1–M9, T0–T3, E0–E4, launch
gates, proof packets and five active fixes, is an engineering synthesis. These
conventions confer no certification. Statistical examples in the evaluation
protocol depend on the stated assumptions about independence and sampling.

When refreshing, inspect the primary version, design, limitations and deployed
protocol or package. Record the date, what was inspected, what the source
supports and which test or decision changes. Keep empirical results separate
from local recommendations. If only abstracts are available, say so. Preserve
useful foundations and remove superseded advice. Repository triage works
without a live literature search.
