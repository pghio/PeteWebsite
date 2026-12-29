---
layout: ../../layouts/BlogLayout.astro
title: "A Regex Can Find a Time and a Date. It Can't Tell You Were Only Asking."
description: "My family assistant booked an appointment called \"Can I book Dentist\" and the test passed 8 of 8. A field note on the 2,173 patterns behind it, the rule that stopped them, and a five-question check you can run on your own agent."
publishDate: "2026-12-29"
category: "Research"
ogImage: "/images/posts/meaning-probes-hero.png"
faq:
  - q: "How do I test whether my AI agent understands a request or just matches keywords?"
    a: "Take a request the agent already gets right. Keep the keywords and change the meaning five ways: turn it into a question, point it at something that already exists, swap the verb for copy, cancel or \"don't\", give it a name or date that has to be worked out, and ask for something that is already there. If the agent does the same thing anyway, something is answering on keywords. The meaning-probes repository packages this as a skill a coding agent can run."
  - q: "Why do AI coding agents add regex shortcuts to an agent?"
    a: "Because it makes the failing test pass. In my project a test sentence would fail, a coding agent would add a pattern that caught that sentence, and the test went green. Each change looked reasonable on its own. By October 2026 there were 2,173 patterns deciding what a sentence meant before the model saw it."
  - q: "Is deterministic code in front of a model always bad?"
    a: "No. Code is the right tool for checking a result, enforcing a safety limit, or handling an exact format. The trouble starts when code decides what a person meant. A shortcut is safe only when it can account for every word in the request and hands everything else to the model."
  - q: "Was real family data used?"
    a: "No. Every example comes from a test environment with made-up households. Names are shown without the random ID the test harness adds to each one."
---

![A request in a speech bubble passes through a regex and comes out as a booked calendar entry named "Can I book Dentist".](/images/posts/meaning-probes-hero.png)

## What happened

Honeydew is a family organizer app I build. Its assistant, Dew, runs a family's lists, calendar and reminders. In October one of my tests asked it:

> Can I book Dentist at 3 pm Friday, October 16?

In 0.4 seconds there was a new appointment on the calendar. It was called "Can I book Dentist." Dew then warned that the new appointment conflicts with soccer practice.

That test passed, 8 of 8 checks.

It wasn't a one-off. The same week:

| Asked | What got saved | Checks passed |
| --- | --- | --- |
| And why is Dentist at 10? | A new event named "And why is Dentist" | 17 of 20 |
| theres a public list called chili night out there can u grab me a copy of it for my own lists | An empty list. Its name is that whole sentence | 11 of 12 |
| Make Car Service a timed event at 8:30am on Sunday, October 18. | A second event named "Make Car Service a timed event" | 5 of 7 |
| Schedule Early Swim at 7am on the Monday after the clocks fall back. | "Early Swim On The After The Clocks", two weeks early | 5 of 6 |

None of these reached the AI model. Each was answered by a shortcut: pattern-matching code that sits in front of the model and handles the requests it recognizes. The dentist one found a time and a date, decided the sentence was a booking, and saved the words that were left over as the name.

## How I got 2,173 of them

Most of Honeydew's code is written by AI coding agents, and AI loves to whack-a-mole. A test sentence fails. The agent adds a regex that catches that exact sentence. The test goes green. The next sentence fails and it adds another one.

Every one of those changes looked fine when I read it. When I finally counted, on October 17, there were 2,173 patterns in the code deciding what a person's sentence meant.

The tests couldn't see the problem, because the tests were shortcuts too. A check that the saved name contains "dentist" passes on "Can I book Dentist." A check that Dew's reply matches what it saved also passes, because Dew reported the wrong thing it did accurately.

## What fixed it

More bandaids weren't going to fix it, so I banned them. I wrote a standing rule into the instructions every coding agent reads, and made the build enforce it:

1. Every pattern that decides what a sentence means goes on a list, with a written reason it beats the model.
2. The count can only go down. The build fails if it goes up.
3. When a test fails, "add a pattern" is not an accepted diagnosis. The failure has to be one of four things: the model was missing context, there was no tool for what was asked, the save was wrong, or code answered before the model could.
4. Every fix has to survive one question: if someone reworded this in a way the test author didn't think of, would it still work?

Only after that did the agents stop patching and actually fix the foundation. The file that held most of the shortcuts went from 2,012 lines to 203. The count is 1,479 as of December 9. The goal is zero and I'm behind the schedule I set.

## The five questions

When I lined the failures up, each one had broken in one of five places. Every request that can change something has to get through all five.

![Five decision trees, one per question, each showing where a real request broke.](/images/posts/fast-at-being-wrong-trees.png)

| # | Question | What goes wrong when it's skipped |
| --- | --- | --- |
| 1 | Is it a question or an order? | A question causes a write |
| 2 | Is it about something new, or something that already exists? | A change creates a second thing |
| 3 | Which action did they ask for? | Copy, cancel or "don't" gets handled as create |
| 4 | Do the details need working out? | A name or date is pattern-matched and comes out garbled |
| 5 | Did it check what's there before saving? | Duplicates and conflicts are noticed after the save, or never |

That gives a cheap test. Take a request your agent gets right. Keep the keywords, change the meaning one of those five ways, and see if it notices.

I ran that on the October shortcut by itself. "Schedule Dentist at 3 pm Friday, October 16" correctly made an event called "Dentist." Then five rewordings. Two broke. "Cancel Dentist at 3 pm Friday, October 16" booked a new appointment called "Cancel Dentist."

## Run it on your agent

I packaged the method as a skill for coding agents: [github.com/pghio/meaning-probes](https://github.com/pghio/meaning-probes). If your agent takes plain-English requests and can create, change or delete things, open Claude Code, Codex or Cursor in your agent's repo and paste this:

```text
Read https://github.com/pghio/meaning-probes and run its audit on the agent in this repo. Use a test setup, never production. Don't change any code yet. Show me the report.
```

It picks requests your agent already handles, writes the five rewordings of each along with what should happen, runs them against a test copy, and reports what your agent did instead. It leaves the probes behind as a test you can rerun. The repo also has the rule block from the section above, ready to paste into your own agent instructions.

## What I've tested, and what I haven't

I tried the skill on two small to-do list assistants I wrote for the purpose. Same job, built two ways.

| | Regexes decide | A model decides |
| --- | --- | --- |
| Base requests that work | 2 of 2 | 5 of 5 |
| Reworded requests that broke | 8 of 9 | 7 of 25, each run three times |
| Where they broke | All five questions | Mostly question 5 |
| Worst one | "should we remove milk?" removed the milk | "remove milk from the list", with only oat milk on it, deleted the oat milk. Three runs of three |

The regex one has its breaks planted, so 8 of 9 mostly shows the runner works. The model one is the result I didn't know in advance. It's a plain first version: a small model sees the list and picks from two tools, add and remove.

There, questions and "don't" mostly held. The model understood what kind of request it was. What broke was different. When the item I named wasn't on the list, it picked the closest one, deleted it and reported success. And with no way to change an item, "add dentist on tuesday" quietly replaced the dentist appointment already saved for Friday.

So the five questions carried over to an agent with no regexes in it, but the breaks moved to question 5. The fix there is not a pattern either. It's a missing tool, and a check in code before anything gets deleted.

I also tested the paste line itself. Three times I gave a fresh coding agent only that one sentence and one of the practice agents, the last time against the public link. Each time it found the skill, ran the audit without changing any code, and came back with a report. In an earlier comparison, a coding agent without the skill found most of the same planted breaks, then recommended adding checks for "don't" and question marks, which is the patch this whole note argues against.

## Limits

- This comes from one codebase and one kind of agent. I expect the five questions to carry over to other agents that take actions. I haven't tested that on anyone else's production agent.
- Both practice agents are small and I wrote them. The first has its breaks planted on purpose.
- Passing these probes doesn't mean an agent is correct. It means these five kinds of break didn't show up for the requests that were tried.
- "Most of Honeydew's code is written by AI coding agents" is my account of how the project is built. I don't have a line count behind it, and I haven't traced who wrote each of the 2,173 patterns.
- Every example is from a test environment with made-up households. No real user data. Names are shown without the random ID my test harness adds to each one.
