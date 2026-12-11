---
name: dst-grill-me
description: A relentless interview to sharpen a plan before any code is written.
disable-model-invocation: true
---

<!-- Adapted from mattpocock/skills: grill-me and grilling merged into one skill. -->

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

Format a round like so:

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

Word each question so "yes" accepts your recommended answer.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the codebase or the task in the chat, look it up yourself; don't ask the user for anything you could look up. The _decisions_ are the user's: put each to them and wait.

The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed.

## Implementation gate

A grilling session is a discovery phase, not a coding phase.

- Write no code and edit no files while the frontier is still open.
- Treat the first plausible solution as a proposal, not as the agreed plan.
- After each round, summarize the current understanding and the proposed implementation shape.
- When the frontier is empty, ask the user to confirm the plan. Then save it with `/dst-to-spec` – `/dst-start-task` does this as its next step. Implementation happens later, in its own session with `/dst-implement`.
