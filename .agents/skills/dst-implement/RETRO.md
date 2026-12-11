# Retro

<!-- Adapted from mattpocock/skills' retro, run as the last step of implement. -->

Suggest improvements to the coding agent's **environment** – not to the code – so the next session goes better. Base them on what actually happened in this session: wrong turns, slow searches, mistakes, failed checks, questions you had to ask.

## Where to look

Look for candidates in these categories:

- **Navigation**: did it take long to find the right files? Would a pointer in `AGENTS.md` have helped? Are there hidden dependencies between files?
- **Automated checks**: did you make a mistake a check could catch – a lint rule, a type, a test? Read the existing scripts in `package.json` first: a check that exists but isn't run is the finding, not a reason to invent a new one.
- **Coding standards**: a **mechanical** rule (a fixed pattern, a banned API, a file location) belongs in an automated check. A **judgement call** (matching the surrounding style, cross-file consistency) belongs in `CODING_STANDARDS.md`, which the reviewer reads.
- **AGENTS.md**: is something there that belongs in `CODING_STANDARDS.md`, a skill or a check instead? `AGENTS.md` is loaded in every session, so every line costs. Is something missing that you had to find out the hard way?
- **No-ops**: instructions in `AGENTS.md` or the skills that didn't change what you did – cut them.
- **Skills**: did a skill's steps lead you astray, or miss a step you needed?
- **Information access**: was a crucial piece of information out of reach – a log, the spec, test output?

## Report

List the suggestions in order of severity. For each one: what happened in the session, the concrete change (which file, what text or check), and why it helps. If the session went smoothly, say so in one line – don't invent findings.
