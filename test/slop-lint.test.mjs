import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, symlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { lintText, walkFiles, discover, readConfig, docRates, extractComments, splitSentences, WORDS, ALL_WORDS, WORD_GROUPS, PHRASE_GROUPS, PHRASES, ARTIFACTS, PROFILES, CODE_EXTS, VERSION } from "../slop-lint.mjs";

const CLI = fileURLToPath(new URL("../slop-lint.mjs", import.meta.url));

test("em-dash is the one hard failure", () => {
  const { em, hits } = lintText("We shipped it — and it worked.");
  assert.equal(em, 1);
  assert.ok(hits.some((h) => h.includes("em-dash")));
});

test("counts multiple em-dashes on a line", () => {
  assert.equal(lintText("a — b — c").em, 2);
});

test("clean prose has no failures and no warnings", () => {
  const { em, hits } = lintText("The build finished in 3 seconds. Tests pass.");
  assert.equal(em, 0);
  assert.equal(hits.length, 0);
});

test("flags focal and marketing words (warnings, not failures)", () => {
  const { em, hits } = lintText("We leverage synergy to delve into robust solutions.");
  assert.equal(em, 0);
  for (const w of ["leverage", "synergy", "delve", "robust"]) {
    assert.ok(hits.some((h) => h.includes(`word "${w}"`)), `expected to flag ${w}`);
  }
});

test("flags cliche intros and constructions", () => {
  assert.ok(lintText("In today's fast-paced world, things change.").hits.some((h) => h.includes("intro")));
  assert.ok(lintText("It's not about speed, it's about trust.").hits.some((h) => h.includes("negated contrast")));
});

test("flags double-hyphen em-dash substitute and emoji", () => {
  assert.ok(lintText("yes -- really").hits.some((h) => h.includes("--")));
  assert.ok(lintText("ship it 🚀").hits.some((h) => h.includes("emoji")));
});

test("flags smart/curly quotes (a generator/word-processor tell), not straight quotes", () => {
  assert.ok(lintText("He said “hello” there.").hits.some((h) => h.includes("smart/curly quote")));
  assert.ok(lintText("It’s fine.").hits.some((h) => h.includes("smart/curly quote")));
  assert.equal(lintText('He said "hello" there.').hits.filter((h) => h.includes("smart/curly")).length, 0);
});

test("word matching is case-insensitive and whole-word", () => {
  assert.ok(lintText("LEVERAGE this").hits.some((h) => h.includes('word "leverage"')));
  assert.equal(lintText("the leveraged buyout").hits.filter((h) => h.includes('word "leverage"')).length, 0);
});

test("flags validate-then-restate reply openers", () => {
  assert.ok(lintText("That is the distinction. Strong leaders learn from setbacks.").hits.some((h) => h.includes("validate-then-restate opener")));
  assert.ok(lintText("The lever you're describing is the interesting part.").hits.some((h) => h.includes("you're describing")));
  assert.ok(lintText("You're right that nobody is pretending otherwise.").hits.some((h) => h.includes("concessive validation")));
  // mid-paragraph "that is the" is not an opener and stays clean
  assert.equal(lintText("We agree that is the file to edit next week.").hits.length, 0);
});

test("flags the uncontracted negated contrast, but not plain docs negation", () => {
  const aphorism = "The danger isn't the failure of the model. It is the rigidity that follows.";
  assert.ok(lintText(aphorism).hits.some((h) => h.includes("negated contrast (uncontracted)")));
  // no article after the negation = ordinary technical prose, not the aphorism shape
  assert.equal(lintText("This field is not required. It is optional.").hits.length, 0);
  assert.equal(lintText("The port is not open. It is closed by default.").hits.length, 0);
});

test("flags standalone aphorism molds", () => {
  const molds = [
    ["Adaptation is what keeps a temporary failure from becoming an operating model.", "is what keeps"],
    ["Leadership is measured by how quickly the organization follows.", "is measured by how"],
    ["Humor lowers the temperature without lowering the standard.", "parallel antithesis"],
    ["A plan should be treated as a hypothesis, not a promise.", "antithesis close"],
    ["The most important form of autonomy may be the ability to abandon a plan.", "hedged superlative"],
    ["The uncomfortable question is whether before is even possible.", "uncomfortable question"],
  ];
  for (const [text, tag] of molds) {
    assert.ok(lintText(text).hits.some((h) => h.includes(tag)), `expected "${tag}" for: ${text}`);
  }
});

test("parallel-antithesis backreference handles e-dropping verbs and requires the echo", () => {
  assert.ok(lintText("It raises the floor without raising the ceiling.").hits.some((h) => h.includes("parallel antithesis")));
  assert.equal(lintText("It lowers the temperature without breaking the process.").hits.length, 0);
});

test("flags corrective anaphora only when the verb echoes", () => {
  assert.ok(lintText("Nobody polices what you download, they police what you sell.").hits.some((h) => h.includes("corrective anaphora")));
  assert.equal(lintText("Nobody knows the answer yet, they said on the call.").hits.length, 0);
});

test("flags the sharp-compliment open and clause-initial worth-noting hedge", () => {
  assert.ok(lintText("That's a sharp addition and it deserves a look.").hits.some((h) => h.includes("compliment-open")));
  assert.ok(lintText("This is such a sharp way to frame the issue.").hits.some((h) => h.includes("compliment-open")));
  assert.ok(lintText("Interesting. Worth noting the spec anticipated this case.").hits.some((h) => h.includes("worth noting")));
  // "sharp" as an ordinary adjective stays clean
  assert.equal(lintText("Use a sharp knife for the tomatoes.").hits.length, 0);
});

test("flags the can/can't modal antithesis only with a verb echo, not conditionals", () => {
  assert.ok(lintText("The law can mandate the audit. It can't mandate that anyone reads it.").hits.some((h) => h.includes("modal antithesis")));
  // different verb: no echo, no hit
  assert.equal(lintText("You can read the file. You cannot edit the schema.").hits.length, 0);
  // conditional continuation is ordinary prose (MedlinePlus-style)
  assert.equal(lintText("Ask how soon you can get it. If you cannot get it, ask why.").hits.length, 0);
});

test("flags contracted and fragment openers at reply position", () => {
  assert.ok(lintText("That's the gap inspection can't close. More below.").hits.some((h) => h.includes("validate-then-restate opener")));
  assert.ok(lintText("Which might be the real test of the policy.").hits.some((h) => h.includes("fragment opener")));
  // mid-sentence "which might" stays clean
  assert.equal(lintText("We picked the option which might work best.").hits.length, 0);
});

test("flags feed-mined molds: noun-subject contrast, superlative prediction, reframes", () => {
  const cases = [
    ["Adoption isn't really a tech problem anymore, it's a change one.", "noun subject"],
    ["The rarest ones will be the ones who can turn usage into a number.", "superlative prediction"],
    ["Treat AI as a transformation initiative rather than an IT project.", "reframe"],
    ["It made ignoring it a permit failure, not just a judgment one.", "echo"],
    ["True value lies in translating capability into habits.", "aphorism open"],
    ["This really resonated with the team.", 'word "resonated"'],
    ["They don't just deploy models, but integrate them into culture.", "not just X, but Y"],
    ["The pattern is exactly what you described in the post.", "validate-then-restate"],
    ["Smart glasses don't mark the birth of surveillance, they mark its spread.", "corrective anaphora"],
  ];
  for (const [text, tag] of cases) {
    assert.ok(lintText(text).hits.some((h) => h.includes(tag)), `expected "${tag}" for: ${text}`);
  }
  // ordinary comparative prose stays clean
  assert.equal(lintText("We chose Postgres rather than keeping SQLite.").hits.length, 0);
  assert.equal(lintText("The fix isn't merged yet because CI is red.").hits.length, 0);
});

test("specimen corpus: coverage floor holds", () => {
  const lines = readFileSync("corpus/specimens/reply-register.txt", "utf8").split("\n").filter((l) => l.trim());
  const caught = lines.filter((l) => lintText(l).hits.length > 0);
  assert.ok(lines.length >= 15, "specimen corpus is non-trivial");
  assert.ok(caught.length / lines.length >= 0.8, `coverage ${caught.length}/${lines.length} fell below 80%`);
});

test("allow suppresses a word warning but leaves the rest of the line flagged", () => {
  const { hits } = lintText("We leverage synergy here.", { allow: ["leverage"] });
  assert.ok(!hits.some((h) => h.includes('word "leverage"')));
  assert.ok(hits.some((h) => h.includes('word "synergy"')));
});

test("allow is case-insensitive in both directions", () => {
  assert.equal(lintText("LEVERAGE this.", { allow: ["leverage"] }).hits.length, 0);
  assert.equal(lintText("leverage this.", { allow: ["Leverage"] }).hits.length, 0);
});

test("allow is exact per catalogue entry: allowing one form leaves siblings flagged", () => {
  const { hits } = lintText("We delve in, delving deep.", { allow: ["delve"] });
  assert.ok(!hits.some((h) => h.includes('word "delve"')));
  assert.ok(hits.some((h) => h.includes('word "delving"')));
});

test("allow suppresses a phrase pasted verbatim", () => {
  const text = "At its core, this is a deep dive.";
  assert.equal(lintText(text).hits.length, 2);
  const { hits } = lintText(text, { allow: ["at its core", "deep dive"] });
  assert.equal(hits.length, 0);
});

test("an allow entry disables every rule its text triggers (phrase and its inner word)", () => {
  const text = "A rich cultural tapestry of markets.";
  assert.equal(lintText(text).hits.length, 2); // the phrase + word "tapestry"
  assert.equal(lintText(text, { allow: ["rich cultural tapestry"] }).hits.length, 0);
});

test("allow never suppresses typographic tells", () => {
  const r = lintText("a — b -- c “quoted” 🚀", { allow: ["—", "--", "“quoted”", "🚀"] });
  assert.equal(r.em, 1);
  assert.ok(r.hits.some((h) => h.includes('"--"')));
  assert.ok(r.hits.some((h) => h.includes("smart/curly quote")));
  assert.ok(r.hits.some((h) => h.includes("emoji")));
});

test("readConfig parses a valid allow list and defaults a missing one to empty", () => {
  const dir = mkdtempSync(join(tmpdir(), "slop-lint-"));
  const good = join(dir, "good.json");
  writeFileSync(good, JSON.stringify({ allow: ["robust", "deep dive"] }));
  assert.deepEqual(readConfig(good), { allow: ["robust", "deep dive"] });
  const empty = join(dir, "empty.json");
  writeFileSync(empty, "{}");
  assert.deepEqual(readConfig(empty), { allow: [] });
});

test("readConfig throws with the path on missing, unparsable, or malformed config", () => {
  const dir = mkdtempSync(join(tmpdir(), "slop-lint-"));
  assert.throws(() => readConfig(join(dir, "nope.json")), /config .*nope\.json/);
  const bad = join(dir, "bad.json");
  writeFileSync(bad, "{ not json");
  assert.throws(() => readConfig(bad), /invalid JSON/);
  const wrong = join(dir, "wrong.json");
  writeFileSync(wrong, JSON.stringify({ allow: ["ok", 42] }));
  assert.throws(() => readConfig(wrong), /array of non-empty strings/);
});

test("catalogue is non-trivial", () => {
  assert.ok(WORDS.length > 50);
  assert.ok(PHRASES.length > 25);
});

test("walkFiles recurses dirs, filters extensions, includes explicit files as-is", () => {
  const md = walkFiles(["."]);
  assert.ok(md.includes("README.md"));
  assert.ok(!md.some((p) => p.endsWith(".json")), "should not pick up .json by default");
  assert.deepEqual(walkFiles(["package.json"]), ["package.json"]); // explicit file, any extension
});

test("walkFiles --ignore substring is honored", () => {
  assert.ok(!walkFiles(["."], { ignore: ["README"] }).includes("README.md"));
});

test("catalogue is sourced: every group has since + source, and WORDS derives from them", () => {
  for (const g of WORD_GROUPS) {
    assert.ok(g.since && g.source && Array.isArray(g.words) && g.words.length);
  }
  assert.deepEqual(WORDS, WORD_GROUPS.filter((g) => !g.profile).flatMap((g) => g.words));
  assert.deepEqual(ALL_WORDS, WORD_GROUPS.flatMap((g) => g.words));
  assert.equal(new Set(ALL_WORDS).size, ALL_WORDS.length, "no duplicate words across groups");
  for (const g of PHRASE_GROUPS) assert.ok(g.since && g.source && g.evidence && g.rules.length, `phrase group ${g.source}`);
  for (const g of [...WORD_GROUPS, ...PHRASE_GROUPS]) {
    if (g.profile) assert.ok(Object.hasOwn(PROFILES, g.profile), `unknown profile ${g.profile}`);
    if (g.evidence) assert.match(g.evidence, /^(M1|M2|P|A)$/);
  }
});

test("VERSION is a semver-ish string", () => {
  assert.match(VERSION, /^\d+\.\d+\.\d+$/);
});

test("VERSION matches the package.json version", () => {
  const pkg = JSON.parse(readFileSync(fileURLToPath(new URL("../package.json", import.meta.url)), "utf8"));
  assert.equal(VERSION, pkg.version);
});

test("CLI runs through a bin symlink (npx path) and fails on an em-dash", () => {
  // npx and package `bin` installs launch the tool via a symlink; the direct-run
  // guard must resolve argv[1] to its real path, or main never runs (exit 0, no output).
  const dir = mkdtempSync(join(tmpdir(), "slop-lint-bin-"));
  const target = join(dir, "sample.md");
  writeFileSync(target, "We shipped it — and it worked.\n");
  const link = join(dir, "slop-lint");
  symlinkSync(CLI, link);
  let code = 0, stdout = "";
  try {
    stdout = execFileSync(process.execPath, [link, target], { encoding: "utf8" });
  } catch (e) {
    code = e.status;
    stdout = e.stdout ?? "";
  }
  assert.equal(code, 1, "symlinked CLI should exit 1 on an em-dash");
  assert.match(stdout, /em-dash failure\(s\)/);
});

test("discover surfaces over-represented tokens and bigrams, excluding catalogue words", () => {
  const samples = ["widgets widgets widgets shiny widgets shiny widgets shiny"];
  const baseline = ["a quiet ordinary afternoon by the river with friends and bread"];
  const cands = discover(samples, baseline, { top: 10, minCount: 2 });
  const tokens = cands.map((c) => c.token);
  assert.ok(tokens.includes("widgets"), "should surface the over-represented unigram");
  assert.ok(tokens.includes("shiny widgets"), "should surface the over-represented bigram");
});

test("discover never re-proposes a word already in the catalogue", () => {
  const cands = discover(["delve delve delve delve"], ["river river"], { minCount: 1 });
  assert.ok(!cands.some((c) => c.token === "delve"));
});

test("discover filters one-off artifacts by document frequency", () => {
  // "zorp" recurs across 2 docs; "blarg" is repeated within a single doc only.
  const samples = ["zorp zorp zorp", "zorp zorp zorp", "blarg blarg blarg blarg blarg"];
  const cands = discover(samples, ["alpha beta gamma delta"], { minCount: 2, minDocs: 2 });
  const toks = cands.map((c) => c.token);
  assert.ok(toks.includes("zorp"), "kept: appears across multiple documents");
  assert.ok(!toks.includes("blarg"), "dropped: appears in only one document");
});

test("discover reports document frequency for surviving candidates", () => {
  const cands = discover(["frobnch good", "frobnch fast", "frobnch bright"], ["plain ordinary sample words"], { minCount: 2, minDocs: 2 });
  assert.ok(cands.some((c) => c.token === "frobnch" && c.docs === 3));
});

test("prompts.json and models.json are valid and consistent", () => {
  const p = JSON.parse(readFileSync("prompts.json", "utf8"));
  const m = JSON.parse(readFileSync("models.json", "utf8"));
  assert.ok(p.version && p.prompts.length >= 10, "a versioned, non-trivial prompt set");
  const ids = p.prompts.map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length, "prompt ids are unique");
  assert.ok(p.prompts.every((x) => x.id && x.genre && x.prompt), "each prompt has id/genre/prompt");
  assert.ok(m.models.length && m.models.every((x) => x.id && x.provider && x.model && x.key), "each model has id/provider/model/key");
});

// ---- 0.10.0 ----------------------------------------------------------------

const has = (text, tag, opts) => lintText(text, opts).hits.some((h) => h.includes(tag));
const EM = String.fromCharCode(0x2014);

test("inflections of catalogued stems are flagged; held forms are not", () => {
  for (const w of ["delved", "fostering", "underscored", "harnessing", "showcased"]) {
    assert.ok(has(`The team ${w} it.`, `word "${w}"`), w);
  }
  assert.equal(lintText("Blood pressure was elevated at the visit.").hits.length, 0);
});

test("2025-2026 staging moves are flagged", () => {
  const cases = [
    ["Let that sink in.", "let that sink in"],
    ["Here's the kicker: nobody read it.", "kicker"],
    ["We tried it. The result? Nothing changed.", "fragment question"],
    ["The cache earns its keep on cold starts.", "earns its keep"],
    ["That word is doing a lot of work here.", "doing a lot of work"],
    ["Ship the fix. This matters.", "This matters."],
    ["That's the whole point of the flag.", "whole point"],
    ["Tests are not optional. Full stop.", "Full stop."],
    ["Not a tool. Not a framework. A habit.", "countdown"],
    ["The question isn't speed. The question is trust.", "noun-echo"],
    ["The bottleneck is no longer the model. It is the review.", "is no longer X"],
    ["The rollout went well, ensuring every team had access by Friday.", "participial tail"],
    ["The rule is load-bearing and quietly useful.", 'word "load-bearing"'],
  ];
  for (const [t, tag] of cases) assert.ok(has(t, tag), `expected "${tag}" for: ${t}`);
  // the countdown needs separate fragments, not an ordinary list sentence
  assert.equal(lintText("Not hungry, not lonely, not in trouble, they still came.").hits.length, 0);
});

test("assistant leakage is flagged", () => {
  assert.ok(has("Certainly! Here's the plan.", "assistant opener"));
  assert.ok(has("As of my last knowledge update, the API was stable.", "knowledge-cutoff"));
  assert.ok(has("Here is a revised version of your review.", "revision-request leakage"));
});

test("Wikipedia words-to-watch rules from PR #9 fire, and their near misses do not", () => {
  assert.ok(has("Up to my last training cutoff, the rule stood.", "knowledge-cutoff"));
  assert.ok(has("I cannot offer medical advice on this.", "advice disclaimer"));
  assert.ok(has("I can't provide legal advice here.", "advice disclaimer"));
  assert.ok(has("No record appears in the provided sources.", "retrieval leakage"));
  assert.ok(has("Based on available information, the mill closed in 1902.", "available information"));
  assert.ok(has("While specific details are limited, the firm grew.", "details are limited"));
  assert.ok(has("This does not by itself establish notability.", "by itself establish", { profiles: ["wiki"] }));
  assert.ok(!has("This does not by itself establish causation.", "by itself establish", { profiles: ["academic"] }));
  assert.ok(has("Her early life is not widely documented.", "not widely documented"));
  assert.ok(has("The law marks a broader shift in policy.", "broader shift"));
  for (const ok of [
    "The first two novels were not widely available in English.",
    "A positive test does not necessarily establish infection.",
    "The night shift starts at ten.",
    "Details are in the appendix.",
  ]) assert.equal(lintText(ok).hits.length, 0, ok);
});

test("machine artifacts fail and cannot be allowed", () => {
  const t = "See [the docs](https://x.org/a?utm_source=chatgpt.com) and :contentReference[oaicite:2]{index=2}.";
  const r = lintText(t, { allow: ["utm_source=chatgpt.com", "oaicite"] });
  assert.equal(r.artifacts, 2);
  assert.ok(r.hits.every((h) => h.includes("artifact")));
  assert.equal(lintText("Sources [cite: 3, 4] and Regenerate response").artifacts, 2);
  assert.equal(lintText("A plain link https://x.org/?utm_source=newsletter").artifacts, 0);
  assert.ok(ARTIFACTS.length >= 6);
});

test("position-scoped closers only fire in the last two sentences", () => {
  const end = "The deploy finished. Logs are in the bucket. Let me know if you'd like the raw output.";
  assert.ok(has(end, "offer-of-help close"));
  const mid = "Let me know if you'd like the raw output. The deploy finished. Logs are in the bucket. The run took four minutes.";
  assert.ok(!has(mid, "offer-of-help close"));
});

test("profiles gate register groups", () => {
  const t = "I hope this email finds you well. The review was laudable.";
  assert.equal(lintText(t).hits.length, 0);
  assert.ok(has(t, "I hope this email finds you well", { profiles: ["email"] }));
  assert.ok(has(t, 'word "laudable"', { profiles: ["review"] }));
  assert.ok(has("In recent years, edge caching has attracted increasing attention.", "centrality-claim", { profiles: ["academic"] }));
  assert.ok(has("Prior work [3-9] studied this.", "citation clump", { profiles: ["academic"] }));
});

test("academic profile: negation carried by the noun (0.10.3)", () => {
  const ac = { profiles: ["academic"] };
  const tag = 'action verb with a "no" object';
  assert.ok(has("Most apps recorded none of it on a bridge.", "mannered negation", ac));
  assert.ok(has("These are events that no rule classifies.", "negative-subject clause", ac));
  assert.ok(has("It links a call to an event whose value no parser matches.", "negative-subject clause", ac));
  assert.ok(has("One channel recorded no event, and neither did the companion API.", "and neither did", ac));
  for (const s of ["Forty apps opened no tab.", "The run recorded no event.", "One rule matched nothing.", "The page made no call to the app.", "The WebView has logged nothing."]) {
    assert.ok(has(s, tag, ac), s);
  }
  // Passives, existence statements, stative verbs and idioms stay clean.
  for (const s of ["The last row holds events for which no origin was recorded.", "Is a statement that no review was required sufficient?", "We found that no app exists in both sets."]) {
    assert.ok(!has(s, "negative-subject clause", ac), s);
  }
  for (const s of ["The study involves no human subjects.", "It has no means of signing in.", "They found no evidence of deployment.", "The agent records no longer than 300 s.", "Make no mistake about it.", "That makes no sense.", "We observed no event for either."]) {
    assert.ok(!has(s, tag, ac), s);
  }
  assert.ok(!has("None of it worked.", "mannered negation", ac));
  // Off without the profile.
  assert.equal(lintText("Forty apps opened no tab, and neither did the rest.").hits.length, 0);
});

test("academic profile: count announcers, teasers and empty pointers (0.10.2)", () => {
  const ac = { profiles: ["academic"] };
  assert.ok(has("Our pipeline has four stages. The first stage collects apps.", "count announcer", ac));
  assert.ok(has("For each capability the analysis records two properties. The first is whose code it is in.", "count announcer", ac));
  assert.ok(has("The registry holds three further kinds of entry that are not channels.", "count announcer", ac));
  assert.ok(has("The registry holds four further kinds that are not channels. Four companion APIs move data.", "count announcer", ac));
  assert.ok(has("Three implications follow, each limited to what these runs observed.", "Three implications follow", ac));
  assert.ok(has("The agent records every channel, and how it does so depends on the channel's shape.", "teaser", ac));
  assert.ok(has("Navigation interception needs a similar qualification, because the value is a URL.", "teaser", ac));
  assert.ok(has("The count depends on the criterion, and the reason is informative.", "teaser", ac));
  assert.ok(has("These figures come from an automated review, and Section 8 states its limits.", "pointer with no content", ac));
  assert.ok(has("An automated review produced them, and Section~\\ref{sec:limitations} states its limits.", "pointer with no content", ac));
  assert.ok(has("A value seen on a channel did not necessarily originate on the web side.", "hedged denial", ac));
  assert.ok(!has("A hit is not necessarily a leak, because the SDK may own the page.", "hedged denial", ac));
  assert.ok(has("Counting each family once gives 27.1%, so apps built from shared templates do not drive the figure.", "self-verdict", ac));
  assert.ok(has("Exact matching found all but 2 of them, so the counts for cookies are not an artifact of the matching.", "self-verdict", ac));
  assert.ok(!has("The rate was 27.2%, or 27.1% when each template family is counted once.", "self-verdict", ac));
  // A count that delivers its items after a colon is not an announcer, and plain counts of things are fine.
  assert.ok(!has("These results matter for two reasons: the bridge is not the main route, and tabs are isolated.", "count announcer", ac));
  assert.ok(!has("The suite has 39 checks. The table has five columns and three rows of data.", "count announcer", ac));
  assert.ok(!has("What the app receives depends on the page: a cookie on sign-in pages and a URL elsewhere.", "teaser", ac));
  // Off by default.
  assert.equal(lintText("Our pipeline has four stages. Three implications follow.").hits.length, 0);
});

test("fenced code and inline code are skipped by word and phrase rules, not by the em-dash", () => {
  const t = "Use `leverage` as the flag name.\n\n```\nwe leverage synergy\n```\n";
  assert.equal(lintText(t).hits.length, 0);
  const fenced = "```\na " + EM + " b\n```\n";
  assert.equal(lintText(fenced).em, 1);
});

test("constructions split over a soft line break are caught once", () => {
  const t = "The danger isn't the failure of the model.\nIt is the rigidity that follows.";
  const hits = lintText(t).hits.filter((h) => h.includes("negated contrast (uncontracted)"));
  assert.equal(hits.length, 1);
  assert.ok(hits[0].includes("across lines"));
});

test("heading and list layout rules", () => {
  const doc = "# Title\n\n## Getting Started Quickly\n\nText.\n\n## Advanced Usage Patterns\n\nText.\n\n## Key takeaways\n\nText.\n";
  assert.ok(has(doc, "Title Case headings"));
  assert.ok(has(doc, 'stock heading "Key takeaways"'));
  const sentence = "# Title\n\n## Getting started\n\nText.\n\n## Advanced usage\n\nText.\n\n## Limits\n\nText.\n";
  assert.equal(lintText(sentence).hits.length, 0);
  const colon = "## Speed: the new moat\n\n## Cost: a hidden tax\n\n## Trust: what matters\n";
  assert.ok(has(colon, "colon-subtitle headings"));
  const bullets = "- **Speed**: fast.\n- **Cost**: low.\n- **Risk**: small.\n";
  assert.ok(has(bullets, "bold lead-in bullets (3 in a row)"));
  assert.ok(!has("- **Speed**: fast.\n- **Cost**: low.\n", "bold lead-in"));
  const pr = "## Summary\n\nx\n\n## Changes\n\nx\n\n## Testing\n\nx\n\n## Motivation\n\nx\n";
  assert.ok(has(pr, "PR template headings", { profiles: ["pr"] }));
  assert.ok(!has(pr, "PR template headings"));
});

test("code mode lints comments only, ignoring comment markers inside strings", () => {
  const src = 'const url = "http://example.com"; // here\'s the updated loader\nconst s = "// we leverage synergy";\n/* Step 1: parse */\n# not a comment in js\n';
  const c = extractComments(src, CODE_EXTS[".ts"]);
  assert.equal(c.split("\n").length, src.split("\n").length);
  assert.ok(!c.includes("leverage"));
  const r = lintText(src, { code: CODE_EXTS[".ts"], profiles: ["code"] });
  assert.ok(r.hits.some((h) => h.startsWith("  1:") && h.includes("chat leakage")));
  assert.ok(!r.hits.some((h) => h.includes("leverage")));
  assert.ok(has("# This function was added to replace the old parser\nx = 1\n", "history narration", { code: CODE_EXTS[".py"], profiles: ["code"] }));
  // code-comment rules never run on prose
  assert.ok(!has("Step 1: install the tool.", "step narration"));
});

test("sentence splitter keeps common abbreviations together", () => {
  assert.deepEqual(splitSentences("See e.g. the docs. Then run it. Dr. Lee agreed."), ["See e.g. the docs.", "Then run it.", "Dr. Lee agreed."]);
});

test("rate advisories need 15+ sentences and flag uniform, participial-heavy prose", () => {
  assert.deepEqual(lintText("One short line. Another one.").advisories, []);
  const uniform = Array.from({ length: 20 }, (_, i) => `The service handles request number ${i} cleanly, ensuring that every caller gets a reply.`).join(" ");
  const r = lintText(uniform);
  assert.ok(r.advisories.some((a) => a.includes("sentence lengths are uniform")));
  assert.ok(r.advisories.some((a) => a.includes("participial clauses")));
  assert.equal(r.em + r.artifacts, 0, "advisories never fail");
  assert.deepEqual(lintText(uniform, { rates: false }).advisories, []);
  const rates = docRates(uniform);
  assert.equal(rates.sentences, 20);
});

test("false-positive screen: screened groups have zero hits on the human baseline", () => {
  const files = walkFiles(["corpus/baseline"], { exts: [".txt"] });
  assert.ok(files.length >= 40, "baseline present");
  const screenedWords = WORD_GROUPS.filter((g) => g.screened).flatMap((g) => g.words);
  const screenedRules = new Set(PHRASE_GROUPS.filter((g) => g.screened && !g.profile).flatMap((g) => g.rules.map((r) => r.msg)));
  const offenders = [];
  for (const f of files) {
    for (const h of lintText(readFileSync(f, "utf8"), { rates: false }).hits) {
      const msg = h.replace(/^\s*\d+: [^ ]+ /, "").replace(/ \(across lines\)$/, "");
      const word = msg.match(/^word "(.+)"$/)?.[1];
      if ((word && screenedWords.includes(word)) || screenedRules.has(msg)) offenders.push(`${f}: ${msg}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test("readConfig accepts known profiles and rejects unknown ones", () => {
  const dir = mkdtempSync(join(tmpdir(), "slop-lint-"));
  const good = join(dir, "p.json");
  writeFileSync(good, JSON.stringify({ allow: [], profiles: ["pr", "email"] }));
  assert.deepEqual(readConfig(good), { allow: [], profiles: ["pr", "email"] });
  const bad = join(dir, "q.json");
  writeFileSync(bad, JSON.stringify({ profiles: ["nope"] }));
  assert.throws(() => readConfig(bad), /"profiles" must be/);
});

test("CLI: unknown profile is a bad invocation; artifacts fail the run", () => {
  const dir = mkdtempSync(join(tmpdir(), "slop-lint-cli-"));
  const f = join(dir, "a.md");
  writeFileSync(f, "Read [this](https://x.org/?utm_source=chatgpt.com).\n");
  const run = (args) => { try { execFileSync(process.execPath, [CLI, ...args], { encoding: "utf8" }); return 0; } catch (e) { return e.status; } };
  assert.equal(run(["--profile", "nope", f]), 2);
  assert.equal(run([f]), 1);
});

test("serious-writing skill: generated catalogue is current", () => {
  execFileSync(process.execPath, [fileURLToPath(new URL("../build-skill.mjs", import.meta.url)), "--check"], { encoding: "utf8" });
});

test("serious-writing skill: tracks this catalogue version and lints clean under every profile", () => {
  const skill = readFileSync("skills/serious-writing/SKILL.md", "utf8");
  assert.ok(skill.includes(`catalogue ${VERSION}`), "SKILL.md names the current catalogue version; review the skill on every bump");
  const all = Object.keys(PROFILES).filter((p) => p !== "code");
  for (const f of walkFiles(["skills/serious-writing"])) {
    const r = lintText(readFileSync(f, "utf8"), { profiles: all, rates: !f.endsWith("catalogue.md") });
    assert.equal(r.em + r.artifacts, 0, `${f} fails`);
    assert.deepEqual(r.hits, [], `${f} warns`);
    assert.deepEqual(r.advisories, [], `${f} has advisories`);
  }
});

test("serious-writing skill: SKILL.md fits upload limits", () => {
  // Copilot rejects skill instructions over 30,000 characters, flattens code blocks into
  // the surrounding text and escapes angle brackets, so SKILL.md uses neither.
  const skill = readFileSync("skills/serious-writing/SKILL.md", "utf8");
  assert.ok(!skill.includes("```"), "SKILL.md has a code block; use a table or list");
  assert.ok(!/[<>]/.test(skill), "SKILL.md has an angle bracket; use FILE, PROFILE or [placeholder]");
  assert.ok([...skill].length <= 30000, `SKILL.md is ${[...skill].length} characters; move detail into references/`);
  const desc = skill.match(/^description: "(.*)"$/m)[1];
  assert.ok(desc.length <= 1024, `description is ${desc.length} characters`);
});

test("code history rule skips version and deprecation notes", () => {
  const py = '"""Dispatch.\n\n.. versionchanged:: 0.7\n   This code was moved to the new dispatcher.\n"""\n';
  assert.ok(!has(py, "history narration", { code: CODE_EXTS[".py"], profiles: ["code"] }));
  const go = "// GetRoute returns a route. This method\n// was renamed to Get() and remains for backwards compatibility.\n";
  assert.ok(!has(go, "history narration", { code: CODE_EXTS[".go"], profiles: ["code"] }));
  assert.ok(has("// This function was added to replace the old parser\n", "history narration", { code: CODE_EXTS[".ts"], profiles: ["code"] }));
});

test("config ignore list skips paths on directory walks", () => {
  const dir = mkdtempSync(join(tmpdir(), "slop-lint-ign-"));
  const cfg = join(dir, "c.json");
  writeFileSync(cfg, JSON.stringify({ ignore: ["notes"] }));
  assert.deepEqual(readConfig(cfg), { allow: [], ignore: ["notes"] });
  const bad = join(dir, "b.json");
  writeFileSync(bad, JSON.stringify({ ignore: [3] }));
  assert.throws(() => readConfig(bad), /"ignore" must be/);
  // the repo's own config keeps docs/research (which quotes tells) out of `slop-lint .`
  assert.ok(readConfig(".slop-lint.json").ignore.includes("docs/research"));
  const out = execFileSync(process.execPath, [CLI, "--quiet", "--no-rates", "docs"], { encoding: "utf8" });
  assert.ok(!out.includes("docs/research"), "docs/research is skipped by the default config");
});

test("refresh: Wikipedia templates expand, and covered or reviewed items are not re-raised", async () => {
  const { expandTemplate, isCovered, loadReviewed } = await import("../refresh.mjs");
  assert.deepEqual(expandTemplate("...in the provided/available sources / search results..."),
    ["in the provided sources", "in the available sources", "search results"]);
  assert.deepEqual(expandTemplate("[claim] should be [treated/presented] as"), ["X should be X as"]);
  assert.ok(isCovered("...in the provided/available sources / search results..."));
  assert.ok(isCovered("despite these challenges"));
  assert.ok(!isCovered("key turning point"));
  const reviewed = loadReviewed(fileURLToPath(new URL("../corpus/refresh-reviewed.json", import.meta.url)));
  assert.ok(Object.keys(reviewed).length > 0);
  for (const [item, decision] of Object.entries(reviewed)) {
    assert.match(decision, /^(added|covered|rejected|held)\b/, item);
    assert.ok(!isCovered(item) || decision.startsWith("covered"), `${item} is now matched; drop it or mark it covered`);
  }
});

test("harness is flagged as a verb, not as the engineering noun", () => {
  assert.ok(has("We harness the power of data.", "as a verb"));
  assert.ok(has("The goal is to harness it.", "as a verb"));
  for (const ok of ["The test harness runs nightly.", "Both eval harnesses pass.", "The harness the team built works."])
    assert.equal(lintText(ok).hits.length, 0, ok);
});

test("mine-transcripts: per-model rule rates from a synthetic session dir, loops dropped", () => {
  const root = mkdtempSync(join(tmpdir(), "slop-mine-"));
  const out = mkdtempSync(join(tmpdir(), "slop-mine-out-"));
  const rec = (model, text) => JSON.stringify({ type: "assistant", timestamp: "2026-11-01T00:00:00Z", message: { model, content: [{ type: "text", text }] } });
  const proj = join(root, "-Users-x-git-demo");
  execFileSync("mkdir", ["-p", proj]);
  writeFileSync(join(proj, "a.jsonl"), [rec("model-a-1", "We should leverage the new cache. It is robust."), rec("model-a-1", "word\n\n".repeat(400))].join("\n"));
  writeFileSync(join(proj, "b.jsonl"), [rec("model-a-2", "The cache is faster now. Tests pass."), "not json"].join("\n"));
  execFileSync(process.execPath, [fileURLToPath(new URL("../mine-transcripts.mjs", import.meta.url)), "--root", root, "--out", out, "--min-words", "1"], { stdio: "pipe" });
  const report = readFileSync(join(out, "report.md"), "utf8");
  assert.match(report, /\| model-a-1 \| 2026-11-01 to 2026-11-01 \| \d+ \| 1 \| 1 \|/);
  assert.match(report, /word "leverage"/);
  assert.match(report, /Risers and fallers: model-a-1 to model-a-2/);
  assert.doesNotMatch(report, /We should leverage/);
});
