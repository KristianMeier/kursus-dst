---
name: dst-start-task
description: >
  Start coding work on a task the user pastes or describes in the chat. Use this skill when
  the user asks to start, set up or begin work on a task. It turns the task into acceptance
  criteria if it has none, then grills the user on the plan and saves it as a spec.
---

<!-- Written for this course. The task always comes from the chat – this skill reads it from nowhere else. No git: the participant works directly in the folder. -->

# Start work on a task

The user pastes a task (often copied from `Opgaver.md`) or describes one in words: `/dst-start-task <text>`. **The chat is the only source.** Don't open `Opgaver.md` or look for the task anywhere else – if the user wrote no task, ask them to paste one.

The course uses no git: don't run git commands, and don't create branches or commits. The work happens directly in the folder.

## Steps

1. **Read the task the user gave you.**
   - **It has acceptance criteria** (lines `AC1: …`, `AC2: …`): use them as they are. Go to step 3.
   - **It has none, or they are too vague to test**: go to step 2.
   - **Nothing**: ask the user to paste a task or describe one. Stop until they do.
2. **Draft acceptance criteria.** Draft a short Danish title, a description ("Som bruger vil jeg …, så …") and acceptance criteria as testable lines `AC1: …`, `AC2: …`. Look up facts in the code yourself; put each open choice to the user as a question with your suggested answer. Show the draft and **wait until the user approves it**. Change it as many times as they ask.
3. **Pick a slug**: a short English name from the title, e.g. `early-bird-badge`. The spec will be `.scratch/<slug>/spec.md`. If that folder exists already, ask the user whether to replace it or use another name.
4. **Report** to the user:

   ```text
   Opgave:  <title>
   Spec:    .scratch/<slug>/spec.md (gemmes efter planlægningen)
   Status:  klar til planlægning

   <the description and the acceptance criteria>
   ```

5. **Grill the plan.** Read `.agents/skills/dst-grill-me/SKILL.md` and follow it in this session, starting right after the report. Always run it – also for small tasks; then the rounds are just short. Write no code.
6. **Save the spec.** When the user has confirmed the plan, read `.agents/skills/dst-to-spec/SKILL.md` and follow it: write `.scratch/<slug>/spec.md`. The spec carries the task and its acceptance criteria, so the next chat doesn't need this one.
7. **Point to the next step:** `/dst-implement .scratch/<slug>/spec.md` in a **new chat** (see the flow in `AGENTS.md`).
