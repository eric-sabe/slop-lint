# Tests and procedure for deliverables

Load this file before drafting or revising a professional deliverable: a design document, report, proposal, spec, README, PR description, incident review, consequential email or paper. SKILL.md Tier 2 states the twelve commandments. This file gives each commandment the test you run on your own draft, then the rules for facts and sources, the drafting procedure, and how to revise someone else's draft.

## The twelve commandments with their tests

1. Write only what this reader can follow from the page. No internal names, no shared history, no undefined borrowed terms. Where a plain word has the same technical meaning, use it (`utilize` to `use`, `methodology` to `method`). Needless long words lower readers' judgment of the writer (measured: Oppenheimer 2006).

   Test: give the section to someone with no project context, or a fresh model session holding only the section, and ask them to say back what it claims. Each miss is missing context. With no cold reader available, list every name, acronym and reference the section uses and mark the ones the page defines. Each unmarked item fails. In the title, summary and first paragraph, define or replace every term a reader from a neighboring team or subfield would not know.

2. Give each paragraph one point. The first sentence states the paragraph's specific claim or question, and the last sentence states what the paragraph established.

   Test: list the first and last sentences of every paragraph. The first sentences should read as a summary of the section. Fail when a last sentence is a bare datum, link, citation or hedge, or when a first sentence would fit any document on the topic ("Reliability is important for any production system"). Then label each sentence by level, 1 for raw data (a log line, a measurement) up to 5 for a conclusion or recommendation. Fail when every sentence sits at 3 or above, which is summary with no evidence, or every sentence sits at 1 or 2, which is a list of facts with no point (craft: Hayot).

3. Connect each sentence to the one before it. A sentence connects by opening on something the reader has already met, usually what the previous sentence ended on, or with a word that states the relation: because, so, but, therefore, for example. Additive openers join nothing.

   Test: list the first five words of each sentence in a paragraph. Most should name something already introduced, and the subject should not change every sentence. Next, read the last words of each sentence. An item introduced there must be taken up within two sentences; if it is not, a step of reasoning is missing, so add the step. Swap two adjacent sentences: if nothing is lost, the paragraph is a list. Finally, every sentence that opens with This, These, That or It needs a noun after the pronoun ("This retry loop") (craft: Gopen and Swan 1990, Williams).

4. State the problem and the main claim before the mechanism. A reader can judge a design choice only after seeing what it solves. Frame the problem as a condition plus its cost to the reader: what they cannot do, what breaks, what it costs them.

   Test: for each section, write "Without this, ...". That content belongs in the section's first three sentences. Then write the one sentence the reader should keep, such as "We recommend X because Y" or "X caused the outage, and Z prevents a repeat". It appears in the summary or opening, again where the argument ends, and at the start of the conclusion. Fail when the opening lists activities (we examined, we analyzed, we discuss) with no finding or decision. Fail when the stated cost is the author's effort ("this took significant engineering time").

5. Answer the questions the reader has, including the hard ones. Do not rebut objections nobody has raised: sentences built on "never", "by construction", "not comparable" or "X, not Y" often answer a critic from an earlier review. Do answer the objections a competent reader will raise, because leaving them out reads as careless.

   Test: for each rebuttal sentence, name the reader who would raise the point. "A reviewer from the platform team" or "anyone who has run this migration" passes. "Nobody" or "a comment on the last draft" fails, so delete the sentence, state the positive fact where the reader needs it, or move it to Risks or Limitations. Then list the two most plausible objections a competent reader would raise: an alternative design, a confound, a cost, a failure mode, a case the proposal does not cover. If either is missing, answer it where the reader would raise it or under Limitations. In Boston Review essays, default models chained rebuttal to rebuttal 52.0% of the time against 32.4% for humans, but New York Times debate essays showed the reverse (10.9% against 21.2%) (measured, debate essays: Kim et al. 2026).

6. Define each term before using it, and keep one name for each thing. Internal identifiers stay in tables, code and appendices, and prose uses descriptive names. A term the document counts with gets a one-sentence definition at first use. State each fact one way everywhere.

   Test: grep the prose for identifier patterns (camelCase, snake_case, ticket keys, file names) and for every synonym of the main objects and actions. Each object should have one name.

7. Describe the system, not its change history. The reader has no earlier version in mind. Credit a predecessor once, saying what is inherited and what is new, then describe what exists in the present tense. A PR description and a changelog are about the change, so history belongs there and nowhere else.

   Test: search for replaced, ported, refactored, upgraded, migrated, previously, used to, now. Rewrite each hit in a document about current state in the present tense.

8. Decide what matters, give it room, and cut the rest. A detail stays if the reader needs it to understand the work, reproduce it, act on it, or decide how far to trust a result. Otherwise it goes to an appendix, a link, or out. The two or three ideas the document depends on each get at least a paragraph, and each topic lives in one place.

   Test: ask "understand, reproduce, act, or trust?" of every sentence. Then ask whether each argument, risk or benefit could appear unchanged in another document on the topic. If it could, tie it to a number, design choice or case from this one, or cut it (measured, debate essays: 65.3% of human main arguments were unique within a debate against 3.4% for model arguments, Kim et al. 2026). For each main topic, list the paragraphs that discuss it, and fail when it appears in non-adjacent places with no stated reason. Headings and figure titles in a findings section state the finding as a sentence ("Most timeouts come from the auth service") (craft: Mensh and Kording 2017).

9. Give each sentence one idea, with the actor as its subject, the action as its verb, and the new information at the end.

   Test: read the last few words of each sentence. Fail when a sentence ends on a citation, hedge, date, link, method detail or "as discussed above" while its claim appears earlier, and fail when it ends on a turn of phrase. Move the claim to the end. A sentence is too long when it holds more items worth stressing than it has stress positions: one per sentence, plus one per correctly used semicolon or colon. Next, list the main verbs of a paragraph. Fail when most are be, have, show, provide, perform or involve, and turn the action hidden in a noun into the verb (`an analysis of the logs was performed` to `we analyzed the logs`). Flag a paragraph whose nominalizations (-tion, -ment, -ness, -ity, -ance) reach about 5% of its words, defined terms excepted. GPT-4o uses nominalizations at about 2.1 times the human rate, and instruction-tuned Llama 3 at about 1.5 times (measured: Reinhart et al. 2025). Split any sentence with more than about seven words between its subject and verb. Keep a passive that puts known information first, since a passive ban helps nobody (craft: Gopen and Swan 1990, Sword).

10. Say what each number means. Lead with the claim, then give the number that supports it. Introduce every table and figure with what the reader should see in it. Give counts with percentages, both raw values with a ratio, units on every quantity, and one denominator for one population.

    Test: after each number, ask "so what?" and "out of how many?"

11. Show one concrete case before the general scheme. Use a request trace, a log excerpt, a worked example or one real customer case, placed early and referred back to.

    Test: can the reader picture one specific instance before meeting the taxonomy or the architecture diagram?

12. Size each claim to its evidence, commit where the evidence allows, and state each limit once.

    Test, in five passes. First, list every hedge with its location and what it attaches to. Fail on a hedge on a measured value, on stacked hedges, and on a hedge with nothing to qualify. Each main claim carries one marker matched to its evidence, and a claim the evidence settles carries none. Second, compare each claim's tense, quantifier and population with what was measured: "latency fell 30% in the canary region last week" must not become "the change cuts latency by 30%". Model summaries of research were about twice as likely as the source abstracts to overgeneralize, and prompts asking for accuracy made it worse (measured: Peters and Chin-Yee 2025). Third, make each `somewhat`, `relatively`, `fairly`, `arguably`, `potentially`, `may help to` or `in a sense` name what it qualifies or become the bounding number ("in 12 of 30 runs"), and make each `first`, `only`, `all`, `new` or `unique` name its comparison. Fourth, for each main claim, write the principle that makes the evidence count ("the canary predicts the fleet because it gets the same traffic mix"), and state it in the text when a competent reader could reject it. Where you can, phrase the claim so a result could contradict it; that phrasing rule is inference with no source behind it. Fifth, put your own judgment at the decision points ("We chose X because ..."), state each limit once in a Limitations or Risks section with the direction of its effect, and note thin evidence (one run, a small margin) in the same paragraph as the claim. Do not add hedges or boosters to sound human: prompting a model for stance makes its boosters overshoot (measured: Crosthwaite et al. 2026).

## Facts and sources

Serious prose rests on checked facts.

- Take facts from primary material read at the time of writing: code, data, logs, results files, the source document. Earlier drafts, status notes and summaries are not sources, and they go stale.
- Keep a fact sheet for the document: each fact, its value, where it was read, and the date. Update it before changing the prose.
- Define every number that appears more than once in one place (a constants file, a LaTeX macros file, one table) so sections cannot disagree.
- Check each claim about a source against the source itself. Find the page, table, section or line that supports the exact sentence, and check the metadata (author, title, date, version), since a real source with wrong details passes an existence check. Record the check. If the source is unavailable, say so and ask for it.
- No `studies have shown`, `experts agree` or `industry best practice` without a named source. Replace a clump of references behind one general sentence with the two or three that support it, each with what it found.
- When one sentence merges facts from several sources, check that each fact is credited to the source it came from. Model drafts over-cite famous sources, so cite the specific source for the specific claim.
- Never invent a citation, number, result, quote, ticket or reason. Where a fact is missing, leave a visible placeholder (`[TODO: p99 before the change]`) and list it for the author.

For reference accuracy rates and citation checks specific to papers, see academic.md.

## Procedure

1. Write the reader sentence and the one sentence the reader should keep (commandment 4).
2. For each section, write the reader's question on arriving and the one-sentence answer.
3. Write each paragraph's point as one sentence. Read the points in order and fix the argument there.
4. Draft each paragraph from its point sentence, given what the reader knows from earlier sections. Do not draft from a checklist or a list of facts to include.
5. Run the tests: first and last sentences and the level map (2), the topic-string, promise and swap tests (3), "Without this" and the keep sentence (4), the who-asked search and the two objections (5), the identifier and synonym grep (6), the change-verb search (7), the portability and zig-zag checks (8), the stress, verb and nominalization checks (9), the so-what pass (10), the hedge, scope, qualifier and warrant passes (12).
6. Check any template, rubric or venue checklist last, and only for missing content. A draft written to fill every slot of a template (PR template headings, an introduction move list) reads as generated.
7. Run the Tier 1 pre-send procedure in SKILL.md, including the linter.
8. Report to the author which commandments pass and which fail and why, plus every placeholder and unverified fact. Do not claim the cold-reader test passed unless someone ran it.

## When revising someone else's draft

Diagnose before rewriting. Quote each sentence that breaks a commandment, name the commandment, and show the rewrite. Rewrites use only facts already in the draft or verified from sources, with a bracketed placeholder where a fact is missing. If the draft's substance is out of date, say so first, since restyling stale content wastes the pass.

After any polish pass, by you or a model, compare each claim's commitment with the author's draft. A claim that went from "X causes Y" to "X may be associated with Y", or from a stated position to "both approaches have merit", changed in meaning, so restore it. Heavy LLM use produced a 68.9% increase in essays that stayed neutral on the question asked (measured: "How LLMs Distort Our Written Language", 2026).
