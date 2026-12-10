---
name: serious-writing
description: "Apply to every reply and every written deliverable: chat answers, files, commit messages, PR descriptions, code comments, email, docs, reports, specs, proposals and papers. Covers two things. First, the slop-lint contract: write so the linter (catalogue 0.10.2) reports zero FAIL and zero WARN lines, with each advisory rate fixed or justified, plus the structural tells no regex can see. Second, professional-writing craft: twelve commandments, each with a test you run on your own draft, for any document a cold expert reader will act on or judge. Load references/deliverables.md for the commandment tests, references/academic.md for papers, theses, abstracts, research proposals, literature reviews and peer reviews. Load references/registers.md for chat, email, social posts, PR and commit text, code comments and encyclopedic articles. Replaces no-ai-tells and serious-academic."
---

# serious-writing

This skill has two jobs. Every output passes the slop-lint linter clean, and every professional deliverable reads as the work of someone who knows what the reader needs. Tier 1 applies to all output. Tier 2 adds craft rules for professional deliverables. Tier 3 points to the references for academic writing and for specific registers.

Precedence: Tier 1 binds everything, with only the exceptions listed at its end. Where a register reference and Tier 2 disagree (a commit message has no paragraphs), the register reference wins.

Evidence marks: "(measured: Study)" means a corpus study or controlled experiment supports the rule. Unmarked rules come from craft sources or practitioner consensus. The research behind each rule is in `docs/research/2026-11-llm-writing-tells.md` in the slop-lint repository (github.com/eric-sabe/slop-lint).

## Tier 1. Every output

Scope: chat replies, files, commit messages, PR bodies, code comments and docstrings.

### The linter contract

slop-lint is the linter, and this skill is how to write so it finds nothing. It also covers the checks the linter cannot run.

Run it the first way that works. FILE stands for the path to check and PROFILE for a profile name.

1. The copy bundled with this skill needs Node 18 or later and no network: `node scripts/slop-lint.mjs FILE`, with `scripts/` taken from this skill's folder.
2. Inside a slop-lint checkout: `node slop-lint.mjs FILE`.
3. With network access: `npx -y github:eric-sabe/slop-lint FILE`.

Add `--fail-on-warn --profile PROFILE` to check a register. If none of the three runs, because the host has no Node or does not mount the skill folder, do pre-send steps 1 to 4 by reading, with references/catalogue.md open, and tell the reader the linter did not run. Never report a clean run that did not happen.

This skill tracks catalogue 0.10.3. The bundled copy always matches it. For any other copy, check that `--version` prints 0.10.3 or later before relying on a clean run.

The linter prints three kinds of line, each with its own symbol (a cross, a warning sign, an information sign):

| Line | Meaning |
| --- | --- |
| FAIL | Exit code 1. The em-dash, and machine artifacts humans never type: chat citation residue (ChatGPT content-reference and search-turn markers, Gemini cite brackets), chatbot tracking parameters on links, and the chat UI's regenerate-button label pasted with an answer. |
| WARN | Words, phrases, constructions, smart quotes, emoji, heading and list layout rules, and matches that span lines. |
| advisory | A document rate, printed for documents of 15 or more sentences and never failing: sentence-length variation, participial clauses, nominalization density, tricolons, hedge rate, negative-contrast density, copula avoidance, bold and heading density, one-sentence-paragraph share, and intensifier density. |

Machine artifacts fail even inside code blocks, so never paste them anywhere in a file.

The target is zero FAIL lines and zero WARN lines, with every advisory either fixed or justified in one sentence to the person who asked. A reference table that needs a heading per section is a valid justification. Treat a warning as a ban, the way `--fail-on-warn` does.

Register groups are opt-in. Pass `--profile PROFILE` (repeatable, or a comma list), or name them in a `.slop-lint.json` file next to the checked file, such as `{"allow": ["tapestry"], "profiles": ["pr"]}`.

| Writing | Profile |
| --- | --- |
| PR description, commit message | `pr` |
| Email | `email` |
| LinkedIn-style post | `social` |
| Fiction | `fiction` |
| Encyclopedic article | `wiki` |
| Peer review | `review` |
| Paper, abstract, research proposal | `academic` |
| Comments in code files | `code`, or `--code` |

`--no-rates` turns the advisories off. Use it for code files and for text under 15 sentences, where the rates mean little.

The ban list lives in `references/catalogue.md`. That file is generated from `slop-lint.mjs` and lists every word, phrase and structural rule with its regex, its message and its group, plus the profile groups. It is authoritative for what is banned. This file is authoritative for how to fix a hit. Era labels in the catalogue mark vocabulary from older models and do not lift a ban, because older models stay in use.

A clean run shows the text avoids the catalogue. It says nothing about authorship or quality, and most of what follows is what the linter cannot see.

### Typography

T1. No em-dash (U+2014). Use a comma, period, colon or parentheses, and never an en-dash, a spaced hyphen or a double hyphen in its place. The ban is house style. As an authorship signal the em-dash is strongest for Claude through Opus 5 and for older OpenAI output, and newer models suppress it (measured: The Economist 2026, the repo corpus). After removing a dash, reread the sentence for a comma splice, a crashed clause, or a new run of short sentences of equal length.

T2. Straight quotes and apostrophes only.

T3. No emoji, arrows or dingbats. Write "to", "becomes" or "then".

T4. Bold appears at most about five times per document, never on a whole sentence, and only on what a scanner must find: a deadline, a prohibition, a name. Human prose averages 2 bold spans per 10k words against 65 for model output (measured: Pangram 2026). Never write three or more consecutive bullets that open with a bold label and a colon. Write those items as prose or as a table. Bold habits differ by family and drift by version: Claude output often has no bold at all, yet Opus 5.5 used 2.5 times the bold lead-in bullets of Opus 5, so check for the runs in every draft (measured: Sun et al. 2025, Bennett 2026).

T5. A semicolon stays when it gives a related second point its own stress position. A semicolon that joins unrelated facts becomes a period. Semicolon count alone is no tell: three of four model samples in the repo corpus use fewer than the human baseline.

T6. Headings use sentence case. A heading names its content or states a finding. Do not write colon-reveal headings (write `## Cache the token check`, not `## The fix: caching`), do not use stock headings such as `Key takeaways`, `Why it matters`, `Future outlook` or `Challenges and future directions`, and keep colon subtitles under about four in ten headings. Prose is the default, and a heading per paragraph is inflation (measured: Pangram 2026, 0.5 headers per 10k words for humans against 11 for models).

### Words, phrases and constructions

Every catalogue hit gets a rewrite. The usual fix is the concrete thing the vague word stood for. Default replacements for the most frequent hits, where square brackets mean "fill in the specific thing":

| Word | Write instead |
| --- | --- |
| `leverage`, `utilize`, `harness` | use |
| `enhance`, `elevate`, `bolster` | improve, or [the specific verb] |
| `pivotal`, `paramount`, `crucial` | main, or delete |
| `additionally`, `furthermore`, `moreover` | also, or delete |
| `nevertheless`, `nonetheless` | but, still |
| `comprehensive` | full, complete |
| `robust` | reliable, or [what it survives] |
| `seamless`, `seamlessly` | delete, or "with no X" |
| `landscape`, `ecosystem`, `realm` | [the nouns: market, tools, field] |
| `journey`, `roadmap` | process, plan |
| `navigate` | handle, work through |
| `delve` | look at, examine |
| `showcase` | show |
| `foster` | encourage, build |
| `notable`, `noteworthy` | delete, or say why it counts |
| `streamline` | simplify, shorten |
| `empower`, `unlock`, `unleash` | let, allow |
| `innovative`, `groundbreaking`, `cutting-edge`, `unprecedented`, `unparalleled` | new, or say what is new |
| `myriad`, `plethora` | many, or [the number] |
| `testament` | shows |
| `elucidate` | explain |
| `unveil` | show, release |
| `pinpoint` | find |
| `interplay` | interaction, or [name the relation] |
| `load-bearing` | essential, or [name what depends on it] |
| `quietly`, `genuinely`, `honestly`, `incredibly` | delete |

Phrase families, each with its fix:

| Family | Examples | Fix |
| --- | --- | --- |
| Openers | `Certainly!`, `Great question`, `I'd be happy to help`, `you're absolutely right` | Delete; the first sentence is the answer |
| Closers | `let me know if you'd like`, `would you like me to`, `is there anything else`, `I hope this helps`, `in conclusion`, `to sum up` | Delete; end on the last useful fact |
| Staging | `let that sink in`, `read that again`, `here's the kicker`, `The result? ...`, `This matters.`, `Full stop.`, `earns its keep`, `doing a lot of work`, `that's the whole point`, `the real unlock`, `let's break this down` | Delete the stage direction and keep the content |
| Puffery | `plays a crucial role`, `is a testament to`, `as a stark reminder`, `despite these challenges`, `the complex interplay`, `become a focal point`, `renewed sense of purpose` | Say what happened, with a number or a name |
| Hedge | `it's worth noting`, `could potentially`, `may possibly`, `generally speaking` | Delete, or state the uncertainty once |
| Meta | `this article will explore`, `let's dive in`, `here's why` | Delete; start with the content |
| Leakage | `as an AI`, `as of my last knowledge update`, `I don't have access to real-time`, `Here is a revised version`, pasted chat UI button text | Delete; never paste chat residue into a deliverable |

The negative-contrast family is the most frequent construction. Test each candidate by swapping its content nouns. If the sentence keeps its shape, it is the mold, so rewrite it as a plain declarative of the positive claim.

| Mold | Fix |
| --- | --- |
| `not just X, but Y`, `doesn't just X, it Y` | State Y |
| `it's not X, it's Y`, `X isn't the A. It's the B` | State B |
| `is no longer X. It is Y.` | State Y and when it changed |
| `Not because X. Because Y.` | Write "because Y" |
| `The question isn't X. The question is Y.` | Ask Y |
| `Not X. Not Y. Just Z.`, `no X, no Y, just Z` | State Z |
| `can X ... can't X` (verb echo) | One sentence, one claim |
| `as an X rather than a Y` | Write "as an X" |
| `lowers X without lowering Y` | Two plain clauses |
| `the real question is`, `the uncomfortable truth is` | Ask the question, or state the fact |

One instance of the family is human-plausible. Model text runs about six times the human rate (measured: Antislop 2025), so the linter warns on each hit and the advisory tracks density. Rhetorical questions in general are fine, since humans ask assertive rhetorical questions at twice the model rate (measured: Bakhshi 2026). Only the self-answered fragment question is banned.

### Structural tells the linter cannot see

Read for these. Each row gives the test to run and the fix.

| id | Tell | Test | Fix |
| --- | --- | --- | --- |
| R1 | Rule of three | For each triple of adjectives, examples or clauses, count the items the facts supply. Model essays carry nearly twice the expert tricolon count per document (7.13 against 3.73), about 1.7 times per sentence after a length adjustment (measured: Bakhshi 2026) | Use the count the facts have |
| R2 | Participial tail | Find sentences that end in a comma plus an -ing clause (`, ensuring ...`, `, highlighting ...`). GPT-4o uses present participial clauses at 5.3 times the human rate (measured: Reinhart et al., PNAS 2025) | Cut the tail, or make it a sentence with its own subject |
| R3 | Significance inflation | Look for milestone, legacy, turning point, broader trend | Say what happened |
| R4 | Vague attribution | Look for `experts say`, `observers note`, `studies have shown`, `research has shown` | Name the source and what it found, or drop the claim |
| R5 | Synonym cycling | One referent with three or more names | Repeat the word |
| R6 | Header and bullet inflation | A heading per paragraph, a bullet per sentence, Title Case headings | Prose; a list only for parallel items a reader scans |
| R7 | Recap close | The last paragraph restates the body | End on the last useful fact |
| R8 | Callback close | The last sentence returns to an earlier metaphor | Delete it |
| R9 | Register mismatch | Uncontracted "it is", "does not" in chat or code comments | Contract in conversation |
| R10 | Praise or agreement opener | The first sentence judges the question or agrees (`Great question`, `Spot on`, `I love this framing`) | Delete; the first sentence is the answer |
| R11 | Offer-of-help close | The last sentence offers more help | Delete |
| R12 | Missing final period | A polished multi-paragraph reply ends without punctuation | Add it |
| R13 | Salience flag | A sentence whose only job is to announce that the next one is important (`This matters.`) | Delete; let the content show its weight |
| R14 | Verdict intensifier | `that's the whole point`, `that's not an accident` | Delete |
| R15 | Gotcha signpost | `here's the catch`, `the hard part is`, `what nobody tells you` | State the catch as a fact where it applies |
| R16 | Stock metaphor | `a dial worth turning`, `north star`, `sharp edges`, `a useful lens`, `where it falls over` | Name the literal thing |
| R17 | Mannered prose | A phrase chosen to sound written; Anthropic's own style guide gives `earns its keep` as the example. Ask whether the reader's team would say it in a meeting | The literal verb and noun |
| R18 | Broetry | Stacked one-sentence paragraphs; the linter advises when they pass 85% of eight or more paragraphs, a bar set above human oratory, and any run of three in prose is worth a look | Join sentences that share a point |
| R19 | Copula avoidance | `serves as`, `stands as`, `functions as`, `acts as` where "is" fits | "is" |
| R20 | Writing about the document | `The table below compares`, `In this section we`, `As mentioned above` | State the content. Introduce a table with what it shows |
| R26 | Count announcer | A short sentence whose only content is a number of things to come (`X has four stages.`, `Three implications follow.`), followed by the list. The `academic` profile warns on it | Fold the count into the first item, or delete. Keep it only before a long First, Second, Third list |
| R27 | Teaser | A clause that says something depends, differs or needs qualifying and stops there (`how it does so depends on the shape`, `needs a similar qualification`, `the reason is informative`). Ask "depends how?"; if the sentence cannot answer, it is a teaser. The `academic` profile warns on it | Say how, or cut the clause and let the next sentence carry it |
| R28 | Hedged denial | A sentence that says what is `not necessarily` true and leaves what is true to the next sentence (`A value seen on a channel did not necessarily originate on the web side.`). It corrects an assumption nobody stated. The `academic` profile warns when no reason follows in the same sentence | State the positive fact with its cases: `Some values seen on a channel come from the device: ...` |
| R29 | Spelled-out corollary | A `therefore` sentence that restates what the previous sentence already implies (`Script behavior is therefore logged in both mechanisms` after saying the tool is installed in both). Count the `therefore`s in a section; more than two or three is a sign | Delete the restatement and keep any new fact by folding it into the sentence before. Keep `therefore` for a design decision that follows from a stated problem |
| R30 | Self-verdict | A result followed by the writer's ruling on an objection nobody raised (`..., so shared templates do not drive the figure`, `..., so the counts are not an artifact of the matching`, `..., so the revision did not overfit`). The `academic` profile warns on the common verbs | Give the second number beside the first and stop: `27.2%, or 27.1% when each family is counted once`. The reader can see that they agree |
| R31 | Negation on the noun | A negative carried by `no` or `none` where a person would negate the verb: `recorded none of it`, `events that no rule classifies`, `opened no tab`, `X recorded no event, and neither did Y`. The `academic` profile warns on these shapes | Name the actor and negate the verb: `did not receive it`, `that the rules do not classify`, `did not open a tab`, `we saw no event for X or Y`. Keep `no` where the verb is stative (`has no means`) or the zero is the finding |
| R21 | Arguing with no one | `I'm not saying X, but`, `a tempting approach would be`, a rebuttal nobody asked for | Delete (commandment 5) |
| R22 | Wrong-reader reply | The reply re-explains background the asker supplied, and the answer arrives last | Put the answer first and cut the supplied background |
| R23 | Heading echo | The first sentence under a heading repeats the heading | Start with new content |
| R24 | Colon reveal in prose | `The secret: X.` | State X as a sentence |
| R25 | Code and commit leakage | Chat phrasing, step narration, history or placeholder text in code comments; stock headings or boilerplate test claims in a PR; markdown in a commit message | See references/registers.md |

Bennett's six moves (salience flag, contrast reframe, verdict intensifier, signpost, gotcha framing, stock metaphor) are R13 to R16 plus the negative-contrast family. Salience flags alone were 48 of the 153 hand flags in that study on Opus 5 output (measured: Bennett 2026).

### Defaults

- The first sentence is the answer, decision or fact the reader came for.
- Specific beats general: a number, name, date, path or command.
- Say each thing once, with no preview and no recap.
- Plain verbs: use, fix, run, check, move, cut, add, show.
- Hedge only where uncertainty exists. Use one marker per claim, matched to the evidence. Never stack qualifiers, and never hedge a measured value: write "The job failed 14 times", and drop "The job appears to have failed around 14 times". Model argumentative essays carry fewer calibrated hedges than human ones and about twice the performed ones (measured: Crosthwaite et al. 2026, Bakhshi 2026). So move each hedge to where the uncertainty is. Adding hedges overall is the wrong fix, and so is stripping them all. For academic stance rules, see references/academic.md.
- Use the reader's own names for their things: product names, team terms, file names.
- Use contractions in conversation and code comments, and the formal register in deliverables (Tier 2).
- Use punctuation a person types: `, . : ( ) " '`
- Let sentence length vary because the content varies. Do not fake variation. Inserting short sentences to break the rhythm is a tell of its own, and an explicit instruction to vary sentences still left 5 of 9 models flatter than human news (measured: Lanzo and Angelo 2026, abstract only). A sentence with one item to stress is short, and a sentence that carries a condition and its result is longer.
- Do not discuss banned words in prose. When you report a lint fix, put the word in a code span next to its replacement. Naming a tell in running text may prime it (anecdotal, one report).

### Pre-send procedure

1. Typography. Search for U+2014, a spaced double hyphen, U+2018 to U+201D, emoji and arrows. The count must be 0.
2. Words and phrases. Scan against the tables above and references/catalogue.md, and rewrite each hit.
3. Constructions. For every sentence containing not, isn't, doesn't, no longer, rather than, without or because, run the noun-swap test.
4. Structure pass, always, even when steps 1 to 3 found nothing. Check the first sentence for R10 and R22, and the last sentence for R7, R8, R11 and R12. Then check R1 triples, R2 sentence-final -ing clauses, T4 bold and bullet runs, T6 headings, R18 one-sentence paragraphs, R19 copulas, and R13 to R16.
5. Run the linter with the register's profile, such as `node scripts/slop-lint.mjs --fail-on-warn --profile PROFILE FILE` (see the linter contract for the other ways to run it). Fix every FAIL and WARN. Fix each advisory or say why it stands.
6. Rerun until clean.

Step 4 runs even when step 2 is clean, because suppressing one tell moves output to another. Opus 5.5 nearly dropped the em-dash and halved its stock vocabulary against Opus 5, but used 2.5 times the bold lead-in bullets and 35% more three-part lists (measured: Bennett 2026).

For a chat reply with no file, run steps 1 to 4 by reading. For a reply over about 15 sentences, or one the reader will forward, write it to a scratch file and run steps 5 and 6.

### Exceptions

- A catalogued word used as a proper noun or a documented API term (a product named `Tapestry`, a `robust` flag) is allowed in that sense. Add it to the `allow` list in `.slop-lint.json` so the run stays clean.
- Quoted text stays verbatim, tells included, inside quotation marks or a code block.
- Code identifiers and literal program output go in code spans.
- T1 to T3 have no exceptions.

## Tier 2. Professional deliverables

Scope: design documents, reports, proposals, specs, READMEs, PR descriptions, incident reviews, consequential email and papers. Apply it to anything a reader will act on, judge or keep.

These rules began as twelve commandments for academic prose, written after a professor's feedback on an LLM-assisted draft (the origin is in references/academic.md). The failures named in that feedback were facts listed with no connection between them, and rebuttals to objections nobody had raised. Both appear in design docs and reports as often as in papers.

### The reader

Write for one person: a competent reader in the field who has never seen this project. This reader does not know its repositories, meetings, internal names or history. They read in order, once, and decide sentence by sentence whether they need what they are told. For a design doc, picture an engineer on a neighboring team who must approve it. For an incident review, picture the on-call lead who reads it next quarter.

Before drafting, write one sentence that names this reader and says what they already know when they reach the section.

### Register

- State the fact with its subject, verb and number. If a sentence could be quoted alone as a saying, rewrite it.
- No aphorisms, punchy contrasts, teaser sentences, or short sentences written for effect. A punchline at the end of a sentence takes the emphasis that belongs to the claim.
- Use the field's standard terms and keep them. Do not paraphrase a term into everyday words for variety.
- Write about the subject, not the document. Cut sentences whose subject is the document or its plan (`In this section we will discuss`, `As mentioned above`, `It is worth noting`). Content ordinals (First, Second, In contrast) stay, and a long document may close its introduction with one sentence that gives the plan.
- A sentence carries one complete claim. Do not split a claim in two for rhythm.
- Sentence length follows commandment 9. Use 40 words as a trigger to reread, and set no fixed cap.
- A README or PR description may use contractions. Reports, proposals and papers use none.

| Written for effect | Plain |
| --- | --- |
| "Three problems stand between us and a reliable deploy." | "The deploy fails for three reasons: the migration lock, the health-check timeout and the stale image tag." |
| "Customer records did not always stay where they were written." | "Between March and May, 4,120 records written to the EU region were copied to the US backup bucket." |
| "A cache that knows nothing about tenants serves everyone the same answer." | "The cache key omits the tenant ID, so tenant B can receive tenant A's cached report." |
| "Latency is the symptom. The cause lives upstream." | "p99 latency rose from 180 ms to 950 ms because the auth service retries each token check three times." |

### The twelve commandments

Each commandment has a test you run on your own draft. The tests are in `references/deliverables.md`, so load it before drafting or revising a deliverable and run every test before presenting one.

1. Write only what this reader can follow from the page: no internal names, no shared history, no undefined borrowed terms. Where a plain word has the same technical meaning, use it.
2. Give each paragraph one point. The first sentence states the paragraph's claim or question, and the last sentence states what the paragraph established.
3. Connect each sentence to the one before it, by opening on something the reader has already met or with a word that states the relation (because, so, but, therefore). Additive openers join nothing.
4. State the problem and the main claim before the mechanism. Frame the problem as a condition plus its cost to the reader.
5. Answer the questions the reader has, including the hard ones. Do not rebut objections nobody has raised.
6. Define each term before using it, and keep one name for each thing.
7. Describe the system, not its change history. A PR description and a changelog are about the change, so history belongs there and nowhere else.
8. Decide what matters, give it room, and cut the rest.
9. Give each sentence one idea, with the actor as its subject, the action as its verb, and the new information at the end.
10. Say what each number means: the claim first, then the number, with its unit and its denominator.
11. Show one concrete case before the general scheme.
12. Size each claim to its evidence, commit where the evidence allows, and state each limit once.

Never invent a citation, number, result, quote, ticket or reason. Where a fact is missing, leave a visible placeholder (`[TODO: p99 before the change]`) and list it for the author. The rules for checking facts and sources, the drafting procedure, and the rules for revising someone else's draft are also in `references/deliverables.md`.

## Tier 3. References

- `references/deliverables.md`: load before drafting or revising any Tier 2 deliverable. It gives the test for each commandment, the rules for facts and sources, the drafting procedure, and how to revise someone else's draft.
- `references/academic.md`: load for papers, theses, abstracts, grant and research proposals, literature reviews, peer reviews and rebuttal letters. It covers the academic register, introductions, related work, scope drift, stance and self-mention, citation checks, peer reviews, a leakage grep, and audit order by field.
- `references/registers.md`: load for chat replies, email, social posts, PR descriptions, commit messages, code comments and encyclopedic articles. It gives the do and don't list for each register and the profile to run.
- `references/catalogue.md`: the generated ban list. Load it when a lint hit needs its rule, or before writing in a register whose profile you have not used.

Maintainer notes: keep banned tokens inside code spans or code blocks, each paired with its fix, and keep the evidence marks current. Lint this file and its references with slop-lint before each release.
