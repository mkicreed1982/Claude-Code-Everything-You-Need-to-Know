/* =====================================================================
   Agent Forge — content model
   Six kinds of automation & agents, each with its own guided workflow.
   Every step has: a brief description, a mini workflow (the clear flow
   for that step), a checklist, and a tip.
   ===================================================================== */

const AGENT_TYPES = [
  {
    id: 'rule-based',
    icon: '⚙️',
    name: 'Rule-Based Automation',
    tagline: 'Scripts, cron jobs & RPA — no AI needed',
    autonomy: 1,
    complexity: 1,
    color: '#5b8def',
    description:
      'Deterministic automation that follows explicit rules you write. If the task never changes and every case can be spelled out, this is the cheapest, most reliable option — and often the right one.',
    examples: ['Nightly backup script', 'Auto-rename & file invoices', 'Form-filling RPA bot'],
    whenToUse: 'The task is repetitive, the rules are fixed, and inputs are predictable.',
    steps: [
      {
        title: 'Identify the repetitive task',
        brief:
          'Pick one task you do the same way every time. Write down its inputs, its outputs, and how often it happens. If you can\'t describe it as "when X, do Y", it may not be a rules problem.',
        workflow: ['Observe your routine', 'Pick one candidate task', 'Note inputs & outputs', 'Confirm it repeats identically'],
        checklist: [
          'Task happens on a schedule or predictable trigger',
          'Inputs and outputs are written down',
          'A human can describe the exact rules',
          'Time saved per week is estimated'
        ],
        tip: 'Automate the task you did three times this week the exact same way — not the one that "would be cool".'
      },
      {
        title: 'Map the rules and triggers',
        brief:
          'Turn the task into explicit logic: what starts it (time, file arrival, event) and every decision along the way. Every branch must have a defined answer — rule-based systems cannot improvise.',
        workflow: ['Define the trigger', 'List every decision point', 'Write if/then rules for each', 'Define the "unknown case" behavior'],
        checklist: [
          'Trigger is precisely defined (time / event / manual)',
          'Every branch has an explicit rule',
          'Unknown or malformed input has a defined fallback',
          'A flowchart or pseudo-code exists'
        ],
        tip: 'If you keep writing "it depends…" while mapping rules, you may actually need an AI-assisted approach — revisit the type picker.'
      },
      {
        title: 'Choose your tool',
        brief:
          'Match the tool to the surface: shell/Python scripts for files and APIs, cron or Task Scheduler for timing, and RPA suites (UiPath, Power Automate Desktop) only when you must drive a GUI that has no API.',
        workflow: ['Check for an API first', 'Script if API exists', 'RPA only for GUI-only apps', 'Pick a scheduler'],
        checklist: [
          'Confirmed whether target systems expose an API',
          'Language/tool chosen and installed',
          'Scheduler chosen (cron, systemd, Task Scheduler)',
          'Credentials stored securely, not hard-coded'
        ],
        tip: 'An API call is ~100× more reliable than clicking pixels. Treat GUI automation as a last resort.'
      },
      {
        title: 'Build the automation',
        brief:
          'Implement the rules in small, testable pieces. Log every action the automation takes so you can reconstruct what happened when (not if) something goes wrong.',
        workflow: ['Implement one rule at a time', 'Log each action', 'Run against sample data', 'Refine until output matches manual result'],
        checklist: [
          'Code split into small functions per rule',
          'Every action writes a log line',
          'Dry-run mode exists (report, don\'t act)',
          'Output matches a manually produced result'
        ],
        tip: 'Build a --dry-run flag first. You will use it more than you think.'
      },
      {
        title: 'Handle errors & edge cases',
        brief:
          'Decide what happens when the network drops, a file is missing, or input looks wrong. The default should be "stop safely and tell a human", never "guess and continue".',
        workflow: ['List likely failures', 'Add retries for transient errors', 'Fail safe on unknown input', 'Notify a human on failure'],
        checklist: [
          'Retries with backoff for network/IO failures',
          'Validation rejects malformed input',
          'Failure notification (email/chat) wired up',
          'Partial-completion state is recoverable'
        ],
        tip: 'Idempotency is the superpower: design so running the job twice causes no harm.'
      },
      {
        title: 'Test with real data',
        brief:
          'Run the automation on a copy of real data, including the messy historical cases. Compare its output to what you would have produced by hand.',
        workflow: ['Clone real data safely', 'Run in dry-run mode', 'Diff against manual results', 'Fix and repeat'],
        checklist: [
          'Tested on real (copied) data, not just samples',
          'At least one deliberately broken input tested',
          'Results verified by the human who owns the task',
          'Edge-case list updated with what you found'
        ],
        tip: 'The weirdest real-world input you can find today is still tamer than what production will send you next month.'
      },
      {
        title: 'Deploy & schedule',
        brief:
          'Move it to where it will actually run (server, VM, your machine), wire up the trigger, and do one supervised production run before you walk away.',
        workflow: ['Install on target machine', 'Configure trigger/schedule', 'Supervised first run', 'Enable for real'],
        checklist: [
          'Runs from a clean environment (not just your dev setup)',
          'Schedule/trigger verified to fire',
          'Secrets injected via env/secret store',
          'First production run watched end-to-end'
        ],
        tip: 'Schedule the first runs during hours when you\'re awake to intervene.'
      },
      {
        title: 'Monitor & maintain',
        brief:
          'Automations rot as the world changes around them. Watch success/failure counts, and set an alert for silence — a job that stops running is worse than one that fails loudly.',
        workflow: ['Track run outcomes', 'Alert on failure AND on silence', 'Review logs weekly at first', 'Update rules as reality changes'],
        checklist: [
          'Success/failure metrics visible somewhere',
          '"Job didn\'t run" alert exists (dead-man switch)',
          'Owner assigned for maintenance',
          'Change log kept for rule updates'
        ],
        tip: 'A dead-man switch (alert when the job does NOT check in) catches the failures your error handler never sees.'
      }
    ]
  },

  {
    id: 'workflow-automation',
    icon: '🔗',
    name: 'Workflow Automation',
    tagline: 'Connect your apps — triggers, actions & integration platforms',
    autonomy: 1,
    complexity: 2,
    color: '#38b2ac',
    description:
      'Event-driven pipelines that move data between apps using platforms like n8n, Zapier, Make, or Power Automate. Still deterministic, but built visually and spanning many services.',
    examples: ['New lead → CRM → Slack alert', 'Email attachment → cloud drive → notify', 'Form submission → spreadsheet → invoice'],
    whenToUse: 'The work is "when this happens in app A, do that in apps B and C".',
    steps: [
      {
        title: 'Define the trigger event',
        brief:
          'Every workflow starts with exactly one event: a new row, an incoming email, a webhook, a schedule. Pin down precisely which event, in which app, carrying which data.',
        workflow: ['Name the source app', 'Pick the exact event', 'Inspect the event payload', 'Decide polling vs. webhook'],
        checklist: [
          'One specific trigger event chosen',
          'Sample payload captured and saved',
          'Webhook preferred over polling where available',
          'Trigger frequency estimated (events/day)'
        ],
        tip: 'Fire the trigger manually once and save the raw payload — it becomes your test fixture for every later step.'
      },
      {
        title: 'Map the data flow',
        brief:
          'Sketch which fields travel from the trigger into each downstream app, and what transformations they need on the way (formats, lookups, merges).',
        workflow: ['List target apps', 'Match source fields → target fields', 'Note format conversions', 'Mark required vs. optional fields'],
        checklist: [
          'Field-mapping table written down',
          'Date/currency/ID format conversions identified',
          'Missing-field behavior decided per field',
          'Duplicate-event handling planned'
        ],
        tip: 'Draw the flow on paper before opening the platform — the visual editor is for building, not thinking.'
      },
      {
        title: 'Pick your platform',
        brief:
          'Choose based on the connectors you need, data privacy (cloud vs. self-hosted), and volume pricing. n8n self-hosts, Zapier has the widest catalog, Make excels at complex branching, Power Automate lives in Microsoft 365.',
        workflow: ['List required connectors', 'Check each platform\'s catalog', 'Weigh hosting & pricing', 'Create the account/instance'],
        checklist: [
          'All needed apps have connectors (or webhooks as fallback)',
          'Data-residency / privacy requirements checked',
          'Monthly task volume fits the pricing tier',
          'Platform account or self-hosted instance ready'
        ],
        tip: 'Any platform that supports generic HTTP/webhook nodes can talk to anything — missing connectors are rarely a dead end.'
      },
      {
        title: 'Connect accounts & auth',
        brief:
          'Authorize each app connection with a dedicated service account where possible, granting the minimum scopes the workflow needs.',
        workflow: ['Create service accounts', 'Authorize each connector', 'Grant minimal scopes', 'Test each connection'],
        checklist: [
          'Connections use a service account, not your personal login',
          'OAuth scopes limited to what\'s needed',
          'Each connection tested with a read call',
          'Token expiry/renewal behavior understood'
        ],
        tip: 'Workflows built on a personal account die when that person leaves or changes their password.'
      },
      {
        title: 'Build steps & branching',
        brief:
          'Assemble the workflow node by node, testing each with the saved sample payload before adding the next. Add filters and router branches for the different cases you mapped.',
        workflow: ['Add one node', 'Run with sample payload', 'Verify output', 'Repeat; add branches last'],
        checklist: [
          'Each node tested individually with real payload data',
          'Branch conditions cover all mapped cases',
          'A catch-all/else branch exists',
          'Workflow named and documented inside the platform'
        ],
        tip: 'Test after every single node you add. Debugging a 12-node flow that "just doesn\'t work" is misery.'
      },
      {
        title: 'Add error paths & retries',
        brief:
          'Platforms fail: APIs rate-limit, tokens expire, payloads surprise you. Configure per-step retries and a global error path that records the failure and alerts someone.',
        workflow: ['Enable step retries', 'Add global error handler', 'Route failures to a log + alert', 'Decide replay strategy'],
        checklist: [
          'Retries with delay set on flaky external calls',
          'Error path posts to a channel or inbox someone reads',
          'Failed runs are replayable after a fix',
          'Rate limits of each API respected'
        ],
        tip: 'Send errors somewhere people already look (Slack, email) — a dashboard nobody opens is a black hole.'
      },
      {
        title: 'Test end-to-end',
        brief:
          'Trigger the workflow for real — including the weird cases: empty fields, duplicates, special characters — and verify every target app received correct data.',
        workflow: ['Fire real trigger events', 'Check every target app', 'Test edge-case payloads', 'Fix and re-run'],
        checklist: [
          'Happy path verified in every target app',
          'Duplicate trigger event tested',
          'Empty/missing field payload tested',
          'Unicode & long-text payloads tested'
        ],
        tip: 'Test the duplicate case on purpose: most platforms will happily create the same CRM contact five times.'
      },
      {
        title: 'Activate & monitor',
        brief:
          'Switch the workflow on, watch the first days of run history closely, and check volume against your plan limits so a busy week doesn\'t silently pause your automation.',
        workflow: ['Activate the workflow', 'Watch run history daily (week 1)', 'Set failure alerts', 'Review volume vs. plan limits'],
        checklist: [
          'Workflow live and processing real events',
          'Run-history review done for the first week',
          'Alerting confirmed working (test a forced failure)',
          'Task-volume headroom on your plan verified'
        ],
        tip: 'Most platforms pause workflows that exceed plan limits — mid-month, silently. Know your ceiling.'
      }
    ]
  },

  {
    id: 'single-llm',
    icon: '✨',
    name: 'AI-Assisted Task',
    tagline: 'A single LLM call — classify, extract, draft, summarize',
    autonomy: 2,
    complexity: 2,
    color: '#9f7aea',
    description:
      'One well-designed model call embedded in your process or code. No loops, no tools — the model transforms an input into an output. The workhorse of practical AI: most "agent" ideas are really this.',
    examples: ['Ticket triage & routing', 'Extract fields from invoices', 'Draft reply suggestions'],
    whenToUse: 'One fuzzy transformation (understand, classify, extract, generate) sits inside an otherwise normal process.',
    steps: [
      {
        title: 'Define the task & success criteria',
        brief:
          'State the transformation in one sentence: "Given X, produce Y." Then define what a good Y looks like — accuracy target, tone, format — and collect 10–20 real input examples with the outputs you\'d want.',
        workflow: ['Write the one-sentence task', 'Collect real input examples', 'Write ideal outputs by hand', 'Set a measurable quality bar'],
        checklist: [
          'Task described as input → output in one sentence',
          '10–20 real examples gathered',
          'Ideal outputs written for each example',
          'Quality bar defined (e.g. 95% correct routing)'
        ],
        tip: 'Writing ideal outputs by hand feels slow but is the highest-leverage hour of the whole project — it becomes your prompt examples AND your eval set.'
      },
      {
        title: 'Choose a model',
        brief:
          'Pick the smallest model that clears your quality bar. Weigh capability, latency, cost per call, and context size. Start with a strong model to prove it works, then try stepping down.',
        workflow: ['Prove feasibility with a top model', 'Try a smaller/faster model', 'Compare on your examples', 'Pick by quality-per-dollar'],
        checklist: [
          'Feasibility confirmed with a capable model',
          'At least one cheaper model compared',
          'Cost per 1,000 calls calculated',
          'Latency acceptable for the use case'
        ],
        tip: 'Get it working with the best model first. Optimizing cost before you\'ve proven quality is optimizing a failure.'
      },
      {
        title: 'Design the prompt',
        brief:
          'Write clear instructions: role, task, rules, and 2–3 of your hand-written examples (few-shot). Tell the model explicitly what to do with ambiguous or invalid input.',
        workflow: ['Draft instructions', 'Add few-shot examples', 'Define the ambiguity rule', 'Iterate against your example set'],
        checklist: [
          'Prompt states role, task, and constraints',
          '2–3 few-shot examples included',
          'Ambiguous-input behavior specified (e.g. return "unknown")',
          'Prompt versioned in source control'
        ],
        tip: 'When output is wrong, the fix is usually adding a rule or an example — not begging with "please be accurate".'
      },
      {
        title: 'Add structured output',
        brief:
          'Free text is hard to consume in code. Request JSON matching a schema (most APIs support structured output or tool-schema modes) so downstream code gets fields, not prose.',
        workflow: ['Define the output schema', 'Enable structured/JSON mode', 'Validate responses against schema', 'Reject & retry invalid output'],
        checklist: [
          'JSON schema written for the output',
          'API structured-output feature enabled',
          'Code validates every response',
          'Invalid responses trigger one retry, then fallback'
        ],
        tip: 'Enums beat free text: "category": "billing" | "bug" | "other" removes a whole class of downstream parsing bugs.'
      },
      {
        title: 'Build the integration',
        brief:
          'Wrap the call in a small function: input in, validated structure out. Handle timeouts, rate limits, and API errors like you would any external service.',
        workflow: ['Wrap call in one function', 'Add timeout & retry handling', 'Log request/response pairs', 'Wire into the surrounding process'],
        checklist: [
          'Single function owns the LLM call',
          'API keys in env/secret store',
          'Timeouts and retries with backoff implemented',
          'Inputs/outputs logged for later evaluation'
        ],
        tip: 'Log every input/output pair from day one — that log becomes your future eval set and your debugging record.'
      },
      {
        title: 'Evaluate on test cases',
        brief:
          'Run the full example set through the real integration and score results against your ideal outputs. Fix the prompt for failure patterns, then re-run everything to check for regressions.',
        workflow: ['Run all examples through', 'Score vs. ideal outputs', 'Fix prompt for failure patterns', 'Re-run full set (watch regressions)'],
        checklist: [
          'Automated eval script exists (even a simple one)',
          'Score meets the quality bar from step 1',
          'Failure cases analyzed, not just counted',
          'Prompt changes re-tested against ALL examples'
        ],
        tip: 'Every prompt tweak can silently break a case that used to pass. Always re-run the whole set, never just the case you fixed.'
      },
      {
        title: 'Add guardrails & fallbacks',
        brief:
          'Decide what happens when the model is unsure, wrong, or the API is down. Low-confidence outputs should route to a human; the surrounding process must degrade gracefully.',
        workflow: ['Add confidence/unknown signal', 'Route uncertain cases to a human', 'Define API-down behavior', 'Bound the blast radius of errors'],
        checklist: [
          'Model can say "unknown" and the code respects it',
          'Human-review queue exists for uncertain outputs',
          'System degrades gracefully when API is unavailable',
          'Worst-case impact of a wrong output assessed'
        ],
        tip: 'An "unknown" bucket reviewed by a human converts your scariest failure mode into a routine task queue.'
      },
      {
        title: 'Ship & monitor quality and cost',
        brief:
          'Deploy, then track three numbers: cost per day, error/validation-failure rate, and (via sampled human review) real-world quality. Feed reviewed samples back into your eval set.',
        workflow: ['Deploy to production', 'Track cost & failure rate', 'Sample outputs for human review', 'Fold findings back into evals'],
        checklist: [
          'Daily cost dashboard or alert exists',
          'Validation-failure rate tracked',
          'Weekly sample review scheduled',
          'Eval set grows with real production cases'
        ],
        tip: 'Production data drifts. The prompt that scored 96% on launch day will meet inputs nobody imagined by month two.'
      }
    ]
  },

  {
    id: 'llm-workflow',
    icon: '🧩',
    name: 'LLM Workflow (Chain)',
    tagline: 'Multiple model calls in fixed patterns — chains, routers, parallel steps',
    autonomy: 2,
    complexity: 3,
    color: '#ed8936',
    description:
      'Several LLM calls composed along paths YOU define in code: prompt chaining, routing, parallelization, evaluator-optimizer loops. The model fills in the steps; your code controls the flow. More predictable than an agent, more capable than one call.',
    examples: ['Draft → critique → revise pipeline', 'Router sending queries to specialist prompts', 'Parallel document analysis + merge'],
    whenToUse: 'The task decomposes into known sub-steps, and you want model power with code-level control.',
    steps: [
      {
        title: 'Decompose the task',
        brief:
          'Break the job into sub-steps a human expert would take. Each sub-step should be one clear transformation — if you can\'t name its input and output, split it further.',
        workflow: ['Do the task manually once', 'Name each sub-step', 'Define input/output per step', 'Remove steps that don\'t need a model'],
        checklist: [
          'Sub-steps listed with clear boundaries',
          'Each step has a named input and output',
          'Steps that plain code can do are NOT model calls',
          'Dependencies between steps mapped'
        ],
        tip: 'One focused call per sub-task beats one mega-prompt doing five things — and you can debug each piece alone.'
      },
      {
        title: 'Choose the composition pattern',
        brief:
          'Match your decomposition to a known pattern: chaining (sequential refinement), routing (classify then dispatch to specialists), parallelization (independent parts at once), or evaluator-optimizer (generate, critique, retry).',
        workflow: ['Review the standard patterns', 'Match steps to a pattern', 'Combine patterns if needed', 'Sketch the flow diagram'],
        checklist: [
          'Pattern chosen for each part of the flow',
          'Sequential vs. parallel decisions justified',
          'Quality-gate points marked in the flow',
          'Flow diagram drawn and shared'
        ],
        tip: 'Routing is underrated: one cheap classifier call in front lets a small model handle 80% of traffic and a big one the hard 20%.'
      },
      {
        title: 'Design each stage prompt',
        brief:
          'Write and test each stage\'s prompt in isolation with realistic inputs before composing anything. Every stage is a mini version of the single-LLM-call discipline.',
        workflow: ['Draft each stage prompt', 'Test stages in isolation', 'Fix stages independently', 'Freeze stage contracts'],
        checklist: [
          'Each stage prompt tested standalone',
          'Realistic (not idealized) inputs used for testing',
          'Stage-level examples collected',
          'Prompts stored and versioned per stage'
        ],
        tip: 'Never debug a chain end-to-end first. Verify each link alone; then composition problems are the only problems left.'
      },
      {
        title: 'Define data contracts between stages',
        brief:
          'Specify the exact schema each stage emits and the next consumes. Validate at every boundary — a malformed middle-stage output should stop the pipeline loudly, not poison everything downstream.',
        workflow: ['Write schema per boundary', 'Add validation between stages', 'Decide per-stage failure behavior', 'Version the contracts'],
        checklist: [
          'JSON schema defined for every stage boundary',
          'Validation runs between every pair of stages',
          'Stage failure → retry, fallback, or halt (decided per stage)',
          'Contracts documented next to the code'
        ],
        tip: 'Garbage from stage 2 becomes confident-sounding garbage from stage 5. Validate at the boundary where it\'s cheap to catch.'
      },
      {
        title: 'Implement the orchestration',
        brief:
          'Write the plain code that moves data through the stages — sequencing, parallel fan-out, routing logic, retries. Keep orchestration in code you control; frameworks are optional, clarity is not.',
        workflow: ['Code the flow skeleton', 'Wire stages together', 'Add per-stage retries', 'Run first end-to-end pass'],
        checklist: [
          'Orchestration readable as a plain function/flow',
          'Parallel stages actually run concurrently',
          'Each stage independently retryable',
          'Intermediate outputs persisted for inspection'
        ],
        tip: 'Persist every intermediate output. When the final answer is wrong, you\'ll find the guilty stage in minutes instead of hours.'
      },
      {
        title: 'Evaluate stages and the whole',
        brief:
          'Score each stage against its own examples AND the pipeline end-to-end. Per-stage scores tell you where quality is lost; end-to-end scores tell you if it matters.',
        workflow: ['Build per-stage evals', 'Build end-to-end evals', 'Find the weakest stage', 'Improve it; re-run everything'],
        checklist: [
          'Eval set exists per stage',
          'End-to-end eval with real inputs exists',
          'Weakest stage identified by data, not vibes',
          'Full re-run after every stage change'
        ],
        tip: 'End-to-end quality is capped by the worst stage. Fix the weakest link before polishing the strongest.'
      },
      {
        title: 'Add observability',
        brief:
          'Instrument every stage: inputs, outputs, latency, token cost, validation failures. A multi-stage pipeline without tracing is undebuggable in production.',
        workflow: ['Add tracing per stage', 'Record tokens & latency', 'Tag runs with IDs', 'Build a "show me this run" view'],
        checklist: [
          'Every stage call traced with a shared run ID',
          'Token usage and latency recorded per stage',
          'Failed validations logged with payloads',
          'A single run can be replayed from logs'
        ],
        tip: 'The question you\'ll ask most in production is "what did stage 3 actually see?" — make that answerable in one query.'
      },
      {
        title: 'Optimize cost & latency',
        brief:
          'Now that quality is proven, cut waste: smaller models for easy stages, caching for repeated inputs, parallelizing what\'s sequential, trimming bloated prompts.',
        workflow: ['Profile cost & time per stage', 'Downsize models where evals allow', 'Cache & parallelize', 'Verify quality held'],
        checklist: [
          'Cost/latency breakdown per stage measured',
          'Cheaper model tested on each easy stage',
          'Caching added for repeated identical inputs',
          'Evals re-run after every optimization'
        ],
        tip: 'The eval suite you built is what makes optimization safe — without it, every cost cut is a gamble on quality.'
      },
      {
        title: 'Deploy & watch drift',
        brief:
          'Ship it, monitor stage-level failure rates and cost, and schedule periodic eval re-runs — model updates and input drift both degrade pipelines quietly.',
        workflow: ['Deploy with monitoring on', 'Alert on stage failure spikes', 'Re-run evals on a schedule', 'Iterate on real traffic'],
        checklist: [
          'Stage failure-rate alerts configured',
          'Cost-per-run tracked over time',
          'Monthly eval re-run scheduled',
          'Real failed runs feed back into eval sets'
        ],
        tip: 'Pin model versions where the API allows it, and re-run evals before adopting a new version — "upgrades" can move your quality in both directions.'
      }
    ]
  },

  {
    id: 'tool-agent',
    icon: '🤖',
    name: 'Tool-Using Agent',
    tagline: 'An LLM in a loop — it decides, acts with tools, observes, repeats',
    autonomy: 3,
    complexity: 4,
    color: '#e53e3e',
    description:
      'A true agent: the model directs its own process, choosing which tools to call (search, code, files, APIs) and looping on the results until the task is done. Powerful for open-ended work; requires real investment in safety, evals, and cost control.',
    examples: ['Coding agent fixing an issue', 'Research agent gathering & synthesizing sources', 'Support agent that reads accounts and takes actions'],
    whenToUse: 'The path to the goal is unpredictable and the model must decide the steps itself.',
    steps: [
      {
        title: 'Define scope & autonomy boundaries',
        brief:
          'Write down what the agent is for, what "done" means, and — most importantly — what it may never do without a human. Set hard budgets: max steps, max cost, max time per task.',
        workflow: ['State the agent\'s job & done-condition', 'List forbidden actions', 'Set step/cost/time budgets', 'Decide where humans approve'],
        checklist: [
          'One-paragraph mission statement written',
          'Explicit "never without approval" action list',
          'Max iterations / max spend per task set',
          'Escalation path to a human defined'
        ],
        tip: 'Agents don\'t know when to stop; you must decide that for them. Budgets are a feature, not a limitation.'
      },
      {
        title: 'Choose model & framework',
        brief:
          'Agents need strong reasoning and reliable tool calling — pick a top-tier model. Then choose your harness: a provider agent SDK, a framework, or a hand-rolled loop (which is smaller than you think).',
        workflow: ['Shortlist strong tool-calling models', 'Pick SDK / framework / hand-rolled', 'Prototype a 2-tool hello-world', 'Confirm the loop runs'],
        checklist: [
          'Model with strong tool-use chosen',
          'Harness decision made and justified',
          'Minimal prototype loops successfully',
          'You can read/print every message in the loop'
        ],
        tip: 'The core agent loop is ~50 lines: call model → execute requested tool → append result → repeat. Understand it even if you use a framework.'
      },
      {
        title: 'Design the tool set',
        brief:
          'Give the agent a small set of well-described tools — each with a clear name, purpose, typed parameters, and informative return values. Tools ARE the agent\'s world; their quality caps its ability.',
        workflow: ['List capabilities the task needs', 'Design each tool\'s schema', 'Write rich tool descriptions', 'Make error returns instructive'],
        checklist: [
          'Fewer, broader tools preferred over dozens of narrow ones',
          'Every tool description says when to use it (and when not)',
          'Tool errors return messages the model can act on',
          'Destructive tools separated from read-only tools'
        ],
        tip: 'A tool error like "file not found: did you mean data/report.csv?" makes the agent self-correct; "Error 404" makes it flail.'
      },
      {
        title: 'Write the system prompt',
        brief:
          'The system prompt is the agent\'s operating manual: its role, its process, how to use tools, when to ask for help, when to stop. Include the rules of engagement from step 1 verbatim.',
        workflow: ['Define role & process', 'Encode the safety boundaries', 'Specify stop & ask-for-help conditions', 'Test against sample tasks'],
        checklist: [
          'Role, goal, and method described',
          'Autonomy boundaries restated in the prompt',
          '"Stop when…" and "ask when…" conditions explicit',
          'Prompt iterated against real transcripts'
        ],
        tip: 'Read full transcripts of the agent working. Every bewildering decision traces back to something your prompt or tools said — or failed to say.'
      },
      {
        title: 'Implement the agent loop',
        brief:
          'Build the loop with its guard rails: execute tool calls, feed back results, enforce the step/cost budgets, detect the model spinning in circles, and persist state so runs are resumable.',
        workflow: ['Build call→act→observe loop', 'Enforce budgets in code', 'Add loop/repeat detection', 'Persist state per step'],
        checklist: [
          'Budgets enforced by code, not by the prompt',
          'Repeated-action detection (same tool, same args) exists',
          'Every step persisted; runs resumable',
          'Clean termination path for success, failure, and budget-out'
        ],
        tip: 'The prompt asks the model to behave; the loop code guarantees it. Never rely on the prompt alone for limits.'
      },
      {
        title: 'Add memory & context management',
        brief:
          'Long tasks overflow the context window. Decide what the agent keeps verbatim, what gets summarized, and what goes to external storage (files, scratchpads, vector stores) it can re-query.',
        workflow: ['Estimate context growth per task', 'Add summarization/compaction', 'Give the agent a scratchpad', 'Test on your longest task'],
        checklist: [
          'Context strategy handles your longest expected task',
          'Older steps summarized or truncated deliberately',
          'External notes/scratchpad tool available',
          'Key facts survive compaction (tested)'
        ],
        tip: 'A simple "notes.md the agent maintains itself" outperforms elaborate memory architectures surprisingly often.'
      },
      {
        title: 'Safety: permissions & human-in-the-loop',
        brief:
          'Run the agent with least privilege: sandboxed execution, scoped credentials, read-only by default. Route irreversible actions (sending, deleting, paying, deploying) through human approval.',
        workflow: ['Sandbox the execution environment', 'Scope credentials to minimum', 'Gate irreversible actions on approval', 'Log every action taken'],
        checklist: [
          'Agent runs in a sandbox/container, not on raw prod',
          'Credentials scoped: the agent can\'t exceed its mission',
          'Approval gate live for the "never without a human" list',
          'Complete audit log of every tool call'
        ],
        tip: 'Design assuming the agent WILL eventually attempt something wrong — the question is what the blast radius is when it does.'
      },
      {
        title: 'Evaluate on realistic tasks',
        brief:
          'Build a suite of 20+ real tasks with checkable outcomes. Run the agent repeatedly (results vary run to run), measure success rate, cost, and steps, and study the failures.',
        workflow: ['Assemble real task suite', 'Run each task multiple times', 'Score success / cost / steps', 'Diagnose failures from transcripts'],
        checklist: [
          'Task suite with objective pass/fail checks',
          'Multiple runs per task (variance measured)',
          'Success rate meets your bar before launch',
          'Top failure patterns identified and addressed'
        ],
        tip: 'An agent that succeeds 90% of the time fails one task in ten. Decide honestly whether your use case tolerates that — and what happens on the failure.'
      },
      {
        title: 'Deploy with oversight',
        brief:
          'Launch narrow: limited users, shadow mode or approval-required mode first. Widen autonomy only as real-world trust accumulates.',
        workflow: ['Ship to a small pilot group', 'Start in approval-required mode', 'Review transcripts weekly', 'Widen autonomy gradually'],
        checklist: [
          'Pilot scope defined (users, task types)',
          'Kill switch reachable in seconds',
          'Transcript review routine established',
          'Autonomy-widening criteria written down'
        ],
        tip: 'Autonomy is earned in production, not granted at design time. Loosen the leash based on evidence.'
      },
      {
        title: 'Monitor, learn & iterate',
        brief:
          'Track success rate, cost per task, human-intervention rate, and user trust over time. Feed real failures back into the eval suite and the prompt/tools.',
        workflow: ['Dashboard the key metrics', 'Review failures weekly', 'Grow the eval suite from production', 'Iterate prompt & tools'],
        checklist: [
          'Success rate & cost-per-task tracked over time',
          'Intervention/override rate visible',
          'Production failures become eval cases',
          'Change log kept: what changed, what moved the metrics'
        ],
        tip: 'Cost per completed task is the honest metric — an agent that\'s cheap per call but needs three attempts isn\'t cheap.'
      }
    ]
  },

  {
    id: 'multi-agent',
    icon: '🕸️',
    name: 'Multi-Agent System',
    tagline: 'Orchestrators & specialists — several agents working together',
    autonomy: 4,
    complexity: 5,
    color: '#d53f8c',
    description:
      'Multiple agents with distinct roles collaborating on one goal — an orchestrator delegating to specialists, a pipeline of experts, or peers reviewing each other. The most capable and the most complex pattern; most projects should exhaust single-agent designs first.',
    examples: ['Research lead + parallel searcher agents', 'Coder + reviewer + tester trio', 'Orchestrator routing to domain specialists'],
    whenToUse: 'A single agent provably hits limits — context size, conflicting roles, or parallelizable workload.',
    steps: [
      {
        title: 'Verify you need multiple agents',
        brief:
          'Multi-agent adds coordination overhead, compounding errors, and multiplied cost. Proceed only if a well-built single agent demonstrably fails: context overflows, role conflicts (e.g. author vs. critic), or work that\'s genuinely parallel.',
        workflow: ['Build/test the single-agent version', 'Document where it breaks', 'Match the failure to a multi-agent benefit', 'Get consensus to proceed'],
        checklist: [
          'Single-agent baseline was actually attempted',
          'Its failure mode is documented, not assumed',
          'The failure maps to context, role-conflict, or parallelism',
          'Cost multiplier (often 5–15×) accepted'
        ],
        tip: 'The best multi-agent architecture decision is often "not yet". A failing single agent gives you the requirements document for the real one.'
      },
      {
        title: 'Design the topology',
        brief:
          'Pick the collaboration shape: orchestrator-workers (a lead plans and delegates), pipeline (specialists in sequence), or peer review (generator + critic). Start with orchestrator-workers — it\'s the easiest to reason about.',
        workflow: ['Compare topologies against your failure mode', 'Choose the simplest that fits', 'Diagram agents & message paths', 'Define where results converge'],
        checklist: [
          'Topology chosen and justified in writing',
          'Diagram shows every agent and every message path',
          'Single convergence point for final output',
          'No agent-to-agent path exists "just in case"'
        ],
        tip: 'Every communication path you add is a place where errors compound. Fewer arrows on the diagram = a system you can debug.'
      },
      {
        title: 'Define each agent\'s role',
        brief:
          'Give every agent a narrow mission, its own system prompt, and only the tools its job requires. Overlapping responsibilities cause duplicated work and contradictory outputs.',
        workflow: ['Write one mission per agent', 'Assign minimal tool sets', 'Check for overlaps & gaps', 'Draft each system prompt'],
        checklist: [
          'Each agent\'s mission fits in two sentences',
          'No two agents share a responsibility',
          'Tool access differs by role (critic ≠ writer ≠ executor)',
          'Every sub-task of the goal has exactly one owner'
        ],
        tip: 'If you can\'t say which agent owns a sub-task in one sentence, the agents can\'t either — and they\'ll both do it, differently.'
      },
      {
        title: 'Design communication & handoffs',
        brief:
          'Define the exact message format agents exchange — task briefs going down, structured results coming back. The orchestrator must give workers enough context; workers must return results the orchestrator can verify.',
        workflow: ['Define task-brief schema', 'Define result schema', 'Include context budget per handoff', 'Validate messages at every hop'],
        checklist: [
          'Task-brief format includes goal, context, constraints, output spec',
          'Result format is structured and verifiable',
          'Handoffs validated like external API calls',
          'Worker failure/timeout behavior defined'
        ],
        tip: 'Most multi-agent failures are delegation failures: the orchestrator hands a worker a vague brief and gets confident nonsense back. Over-specify the brief.'
      },
      {
        title: 'Design shared state & memory',
        brief:
          'Decide what agents share (a task board, artifact store, or shared files) versus keep private. Prefer artifacts over chatter: agents writing to a shared workspace beats agents talking at each other.',
        workflow: ['Choose the shared substrate', 'Define read/write rights per agent', 'Prevent concurrent-write conflicts', 'Plan state cleanup per run'],
        checklist: [
          'Shared state lives somewhere durable & inspectable',
          'Write permissions defined per agent',
          'Concurrent edits handled (locks, queues, or ownership)',
          'A human can read the shared state mid-run'
        ],
        tip: 'A shared filesystem or task board you can open and read mid-run is worth more than any message bus you can\'t.'
      },
      {
        title: 'Implement orchestrator & specialists',
        brief:
          'Build incrementally: orchestrator with ONE worker first, verify the delegation loop end-to-end, then add specialists one at a time. Each new agent multiplies debugging surface.',
        workflow: ['Build orchestrator + 1 worker', 'Verify brief→work→result loop', 'Add one specialist at a time', 'Re-test after each addition'],
        checklist: [
          'Two-agent version worked before adding more',
          'Each agent independently testable with mock messages',
          'Global budgets span ALL agents (cost, time, steps)',
          'Full-system run traced end-to-end'
        ],
        tip: 'Debug two agents before you own five. Problems that are subtle at n=2 are chaos at n=5.'
      },
      {
        title: 'Evaluate the system end-to-end',
        brief:
          'Score the final output against a single-agent baseline on the same tasks — quality, cost, and latency. Also test failure injection: what happens when one worker returns garbage?',
        workflow: ['Run task suite through the system', 'Compare vs. single-agent baseline', 'Inject worker failures deliberately', 'Fix the weakest link'],
        checklist: [
          'End-to-end eval on 20+ realistic tasks',
          'Beats the single-agent baseline enough to justify cost',
          'Garbage-from-one-worker case tested',
          'Orchestrator verifies (not just trusts) worker results'
        ],
        tip: 'If the multi-agent system doesn\'t clearly beat your single-agent baseline, ship the single agent. Nobody is impressed by architecture.'
      },
      {
        title: 'Contain cost & failures',
        brief:
          'Multi-agent systems burn tokens fast and fail in cascades. Enforce global budgets, add circuit breakers (halt the run when error rates spike), and make partial results salvageable.',
        workflow: ['Enforce a global run budget', 'Add circuit breakers', 'Persist partial results', 'Define degraded modes'],
        checklist: [
          'Whole-run cost ceiling enforced in code',
          'Run halts when repeated worker failures occur',
          'Partial progress survives a halted run',
          'Fallback to simpler mode (fewer agents) exists'
        ],
        tip: 'One retry loop inside one worker inside one parallel branch can quietly 10× a run\'s cost. Budgets must be global, not per-agent.'
      },
      {
        title: 'Deploy & observe the swarm',
        brief:
          'Ship with tracing that shows the whole conversation tree per run. Watch coordination metrics — handoff failures, duplicated work, orchestrator overrides — alongside output quality.',
        workflow: ['Deploy with full run tracing', 'Dashboard coordination metrics', 'Review failed runs weekly', 'Simplify wherever possible'],
        checklist: [
          'A single run\'s full agent tree is viewable in one place',
          'Handoff-failure and duplicate-work rates tracked',
          'Cost per completed task trended over time',
          'Standing agenda item: "which agent can we remove?"'
        ],
        tip: 'The best iteration for a multi-agent system is often deletion — every agent you remove makes the rest more reliable.'
      }
    ]
  }
];

/* ---------------------------------------------------------------
   Decision helper — a short quiz that recommends an approach.
   Each answer adds points to one or more type ids.
   --------------------------------------------------------------- */
const QUIZ = [
  {
    question: 'How predictable is the task, run to run?',
    answers: [
      { label: 'Identical every time — fixed rules cover it', scores: { 'rule-based': 3, 'workflow-automation': 2 } },
      { label: 'Mostly fixed, but one step needs judgment (classify, extract, draft)', scores: { 'single-llm': 3, 'llm-workflow': 1 } },
      { label: 'Known sub-steps, but each needs real understanding', scores: { 'llm-workflow': 3, 'single-llm': 1 } },
      { label: 'Unpredictable — the path must be figured out per task', scores: { 'tool-agent': 3, 'multi-agent': 1 } }
    ]
  },
  {
    question: 'What does the work mostly involve?',
    answers: [
      { label: 'Moving data between apps and services', scores: { 'workflow-automation': 3, 'rule-based': 1 } },
      { label: 'Files, systems, or scheduled jobs on a machine', scores: { 'rule-based': 3 } },
      { label: 'Understanding or producing language/content', scores: { 'single-llm': 2, 'llm-workflow': 2 } },
      { label: 'Taking multi-step actions: searching, running code, using tools', scores: { 'tool-agent': 3, 'multi-agent': 1 } }
    ]
  },
  {
    question: 'How much should the system decide on its own?',
    answers: [
      { label: 'Nothing — it executes exactly what I defined', scores: { 'rule-based': 2, 'workflow-automation': 2 } },
      { label: 'It makes judgment calls inside steps I control', scores: { 'single-llm': 2, 'llm-workflow': 2 } },
      { label: 'It plans and executes; I review important actions', scores: { 'tool-agent': 3 } },
      { label: 'Multiple roles coordinating on a big goal', scores: { 'multi-agent': 3, 'tool-agent': 1 } }
    ]
  },
  {
    question: 'How big is the task per run?',
    answers: [
      { label: 'Seconds — one small action or transfer', scores: { 'rule-based': 2, 'workflow-automation': 2, 'single-llm': 1 } },
      { label: 'A few connected steps with checks between', scores: { 'llm-workflow': 3, 'workflow-automation': 1 } },
      { label: 'An open-ended session of investigation and action', scores: { 'tool-agent': 3 } },
      { label: 'Huge — parallel workstreams or distinct expert roles', scores: { 'multi-agent': 3 } }
    ]
  }
];

/* Shared principles shown on the home screen */
const PRINCIPLES = [
  { icon: '🪜', title: 'Climb the ladder', text: 'Start with the simplest kind of automation that could work. Add model calls, then agency, only when the simpler rung provably fails.' },
  { icon: '🎯', title: 'Define "done" first', text: 'Every kind of automation needs a success definition before you build — rules, prompts, and agents all drift without one.' },
  { icon: '🧪', title: 'Evaluate everything', text: 'A small set of real examples with known-good outputs is the backbone of every AI project, from one prompt to a swarm.' },
  { icon: '🛡️', title: 'Bound the blast radius', text: 'Give any system exactly the access its job needs, gate irreversible actions on humans, and assume it will eventually be wrong.' }
];
