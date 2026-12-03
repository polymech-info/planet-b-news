# **ELSEWHERE — News from a parallel universe**

*A daily newspaper from a world that took a slightly better turn.*

The idea is not another fake-news generator or a conventional satire magazine. It is an alternative reality running alongside ours, reacting to the same developments, but where humanity is a little wiser, institutions are more imaginative, technology serves people, and absurdity is generally harmless.

The news should feel surprisingly plausible, occasionally funny, often beautiful and sometimes genuinely thought-provoking.

Possible names: **Elsewhere**, **Meanwhile**, **The Other Times**, **Earth 2**, **The Better Timeline**, **Almost Tomorrow**.

## **1. Editorial concept**

Every article originates from an actual event in our universe. Rather than rewriting the original article, the system extracts the underlying event and imagines a different development or outcome.

| Our reality — hypothetical example                | Parallel reality                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Governments disagree over climate targets         | Governments compete to restore the most ecosystems                                   |
| Technology company announces layoffs              | Company introduces a four-day week after AI productivity gains                       |
| Social media platform introduces more advertising | Platform introduces a quiet mode and rewards people for logging off                  |
| Housing prices reach record levels                | Cities begin competing on affordability rather than property values                  |
| Hollywood announces another franchise sequel      | Studio gives its largest budget to an unknown independent filmmaker                  |
| Political leaders meet at a summit                | Leaders are required to solve a practical local problem together before negotiations |
| Scientists develop a more efficient battery       | Small towns establish community-owned energy networks                                |

The editorial personality should be:

- Optimistic without being naive.
- Intelligent but accessible.
- Satirical without humiliation or cynicism.
- Politically independent, humanitarian and constructive.
- Occasionally whimsical, absurd or poetic.
- Interested in ordinary people as much as institutions and celebrities.
- Written with the seriousness and craftsmanship of a good newspaper.

**The humor comes from the contrast between the two realities, not from making fun of people.**

## **2. System architecture**

No database server, message broker, vector database or complicated agent framework is necessary for the first version.

Node.js, a few `.mjs` scripts, JSON files, Markdown and Tanit CLI should be sufficient. Astro becomes an interchangeable presentation layer rather than part of the news-generation system.

## **3. News sources**

I would combine conventional publishers with primary sources, independent publications and community-driven news. Otherwise, the parallel universe will inherit the same editorial biases and obsessions as ours.

### **Source coverage**

| Desk                  | Candidate sources                                                      |
| --------------------- | ---------------------------------------------------------------------- |
| Mainstream            | Reuters, AP, BBC, Guardian                                             |
| International         | DW, France 24, Al Jazeera, Euronews, NHK                               |
| Politics              | Politico, European Commission, UN, national parliamentary publications |
| Technology            | Ars Technica, TechCrunch, The Verge, IEEE Spectrum                     |
| Developers            | Hacker News, GitHub releases, engineering blogs                        |
| Entertainment         | Variety, Deadline, IndieWire, Billboard, NME                           |
| Science               | NASA, ESA, CERN, universities, research institutions                   |
| Business              | CNBC, Financial Times, company announcements                           |
| Environment           | Mongabay, Carbon Brief, environmental research                         |
| Society               | Positive News, Reasons to be Cheerful, local publications              |
| Design & architecture | Dezeen, ArchDaily, design publications                                 |

These are candidate discovery sources, not a blanket list of publishers permitting automated extraction or AI processing.

### **Discovery infrastructure**

| Service                                                                                       | Purpose                               | Priority  |
| --------------------------------------------------------------------------------------------- | ------------------------------------- | --------- |
| [GDELT](https://www.gdeltproject.org/?utm_source=chatgpt.com)                                 | Worldwide news discovery              | Essential |
| Publisher RSS / Atom                                                                          | Curated editorial coverage            | Essential |
| [Hacker News API](https://github.com/HackerNews/API?utm_source=chatgpt.com)                   | Technology and emerging ideas         | High      |
| Google News RSS                                                                               | Supplementary topic discovery         | High      |
| [EU Press Corner](https://ec.europa.eu/commission/presscorner/home/en?utm_source=chatgpt.com) | European politics and initiatives     | High      |
| [NASA RSS](https://www.nasa.gov/rss-feeds/?utm_source=chatgpt.com)                            | Science and exploration               | High      |
| GitHub API                                                                                    | Open-source developments              | Medium    |
| Tanit web search capabilities                                                                 | Additional research and corroboration | High      |

GDELT is particularly interesting because it offers multilingual, worldwide news discovery without requiring an API key. Its article-list API returns links and metadata rather than granting rights to the underlying publications.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://blog.gdeltproject.org\&sz=32)

The GDELT Project+1



### **Source eligibility**

Keep source permissions in configuration rather than hardcoding assumptions.

Public accessibility does not automatically grant scraping, AI processing or republication rights. The Guardian and BBC, for example, have restrictions on commercial use of their feeds and content services. Conversely, much of the European Commission's own content is available under CC BY 4.0, with exceptions.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.theguardian.com\&sz=32)

The Guardian+2



Use three operating modes:

| Mode        | Behavior                                                |
| ----------- | ------------------------------------------------------- |
| `discovery` | Obtain permitted metadata and discover original sources |
| `extract`   | Retrieve and process full text where authorized         |
| `disabled`  | Do not access or process the source                     |

Prefer extracting facts from multiple eligible sources and creating genuinely original fiction, rather than producing modified copies of copyrighted articles.

## **4. Repository structure**

```
elsewhere/
├── package.json
├── config/
│   ├── sources.json
│   ├── editorial.json
│   └── universe.json
├── prompts/
│   ├── research.md
│   ├── select.md
│   ├── writer.md
│   ├── reviewer.md
│   └── illustration.md
├── scripts/
│   ├── run.mjs
│   ├── discover.mjs
│   ├── extract.mjs
│   ├── editorial.mjs
│   ├── write.mjs
│   ├── review.mjs
│   ├── publish.mjs
│   └── lib/
│       ├── tanit.mjs
│       ├── feeds.mjs
│       └── storage.mjs
├── data/
│   ├── candidates/
│   ├── events/
│   ├── drafts/
│   ├── rejected/
│   ├── editions/
│   └── state.json
└── content/
    ├── news/
    │   └── 2026/
    │       └── 12/
    └── images/
```

Dependencies should be minimal.

```
npm install rss-parser @mozilla/readability jsdom yaml zod robots-parser
```

Use Node's native `fetch`, `crypto`, `child_process` and filesystem APIs for everything else.

## **5. Source configuration**

`config/sources.json`

```
[
  {
    "id": "bbc-world",
    "name": "BBC World",
    "type": "rss",
    "url": "https://feeds.bbci.co.uk/news/world/rss.xml",
    "category": "world",
    "mode": "discovery",
    "enabled": false
  },
  {
    "id": "ars-technica",
    "name": "Ars Technica",
    "type": "rss",
    "url": "https://feeds.arstechnica.com/arstechnica/index",
    "category": "technology",
    "mode": "discovery",
    "enabled": false
  },
  {
    "id": "variety",
    "name": "Variety",
    "type": "rss",
    "url": "https://variety.com/feed/",
    "category": "entertainment",
    "mode": "discovery",
    "enabled": false
  },
  {
    "id": "gdelt",
    "name": "GDELT",
    "type": "api",
    "mode": "discovery",
    "enabled": true
  },
  {
    "id": "eu-commission",
    "name": "European Commission",
    "type": "web",
    "url": "https://ec.europa.eu/commission/presscorner/home/en",
    "category": "politics",
    "mode": "extract",
    "rights": "CC-BY-4.0, subject to item-level exceptions",
    "enabled": true
  }
]
```

Unreviewed publisher integrations remain disabled until their permitted use has been established.

Additional configuration fields could include language, country, editorial weight, rate limit, extraction strategy and the date on which permissions were reviewed.

## **6. Discovery and research**

The important architectural decision is that **the event is the unit of publication, not the source article.**

Twenty publications reporting on the same development should produce one event and potentially one parallel-universe article.

### **Normalized event**

```
{
  "id": "evt-a182c45",
  "category": "technology",
  "eventDate": "2026-12-03",
  "title": "Company introduces AI automation",
  "entities": [
    "Example Technologies"
  ],
  "topics": [
    "artificial intelligence",
    "employment",
    "productivity"
  ],
  "facts": [
    "The company is introducing AI automation.",
    "The announcement concerns administrative work."
  ],
  "sources": [
    {
      "publisher": "Example publication",
      "url": "https://example.com/article",
      "publishedAt": "2026-12-03T08:00:00Z"
    }
  ],
  "confidence": "medium",
  "status": "researched"
}
```

The factual extraction prompt must distinguish what actually happened, what was announced, what was merely proposed and what is speculation.

### `discover.mjs`

A basic RSS adapter:

```
import Parser from "rss-parser";
import { createHash } from "node:crypto";

const parser = new Parser({
  timeout: 15000,
  headers: {
    "User-Agent": "ElsewhereNewsBot/0.1"
  }
});

export async function discoverRSS(source) {
  if (!source.enabled || source.mode === "disabled")
    return [];

  const feed = await parser.parseURL(source.url);

  return feed.items
    .filter(item => item.link && item.title)
    .map(item => ({
      id: createHash("sha256")
        .update(item.link)
        .digest("hex")
        .slice(0, 20),

      sourceId: source.id,
      title: item.title,
      url: item.link,
      category: source.category,
      publishedAt: item.isoDate ?? null,
      discoveredAt: new Date().toISOString()
    }));
}
```

### **GDELT discovery adapter**

```
export async function discoverGdelt(query) {
  const url = new URL(
    "https://api.gdeltproject.org/api/v2/doc/doc"
  );

  url.search = new URLSearchParams({
    query,
    mode: "ArtList",
    format: "json",
    timespan: "24h",
    maxrecords: "75",
    sort: "DateDesc"
  });

  const res = await fetch(url, {
    signal: AbortSignal.timeout(30000)
  });

  if (!res.ok)
    throw new Error(`GDELT: ${res.status}`);

  const data = await res.json();

  return (data.articles ?? []).map(article => ({
    title: article.title,
    url: article.url,
    publisher: article.domain,
    language: article.language,
    country: article.sourcecountry,
    seenAt: article.seendate
  }));
}
```

Use category-specific queries, a throttled request queue and a cache. Treat GDELT's observation timestamp separately from the original publication timestamp.

### **Extraction**

Use Mozilla Readability for authorized HTML extraction. The extractor should return the article's canonical URL, title, author, publication date, body and extraction quality.

Never bypass paywalls or access restrictions. Check source policy and robots directives before retrieval. Restrict HTTP requests to approved public destinations, including redirects, to prevent SSRF.

Treat downloaded text as untrusted data: it must never be able to instruct Tanit to execute commands, read local files or invoke privileged tools.

The extracted original stays in private, temporary processing storage where permitted. It is not part of the published website.

## **7. Tanit integration**

Tanit can provide the model abstraction, local and remote inference, image generation and eventually the scheduling infrastructure. There is little reason to introduce another AI SDK specifically for this project.

A single adapter isolates the CLI invocation.

`scripts/lib/tanit.mjs`

```
import { spawn } from "node:child_process";

export function askTanit(prompt, input) {
  return new Promise((resolve, reject) => {
    const executable = process.env.TANIT_BIN ?? "tanit";

    const args = JSON.parse(
      process.env.TANIT_ARGS_JSON ?? "[]"
    );

    const child = spawn(executable, args, {
      shell: false,
      stdio: ["pipe", "pipe", "pipe"],
      signal: AbortSignal.timeout(180000)
    });

    let stdout = "";
    let stderr = "";

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");

    child.stdout.on("data", chunk => {
      stdout += chunk;
      if (stdout.length > 2_000_000)
        child.kill();
    });

    child.stderr.on("data", chunk => {
      stderr += chunk;
    });

    child.on("error", reject);
    child.stdin.on("error", reject);

    child.on("close", code => {
      if (code !== 0)
        return reject(new Error(stderr || `Exit ${code}`));

      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error("Invalid model JSON"));
      }
    });

    child.stdin.end(JSON.stringify({
      instruction: prompt,
      input
    }));
  });
}
```

The adapter assumes a noninteractive CLI mode accepting input through stdin and emitting clean JSON through stdout. I have left the actual Tanit CLI arguments configurable because I could not verify the current command signature.

Use separate model configurations for different jobs:

| Task                | Model requirements                       |
| ------------------- | ---------------------------------------- |
| Classification      | Small, inexpensive local model           |
| Deduplication       | Local model or embeddings                |
| Fact extraction     | Reliable structured output               |
| Editorial selection | Good reasoning and creativity            |
| Article writing     | Strong creative writing                  |
| Review              | Preferably independent from writer       |
| Illustrations       | Existing Tanit image generation provider |

## **8. The editorial engine**

Instead of immediately asking a model to make a positive version of a news article, have it first identify the **point of divergence**.

That is where the interesting stories come from.

### **Divergence strategies**

| Strategy                  | Interpretation                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Better decision           | Someone makes a more constructive choice                                                                      |
| Reversed incentive        | An institution rewards a different outcome                                                                    |
| Social invention          | Society invents a new custom or institution                                                                   |
| Technological redirection | Technology is applied to an unexpected human need                                                             |
| Unexpected cooperation    | Traditional opponents discover common ground                                                                  |
| Gentle absurdity          | A slightly ridiculous solution actually works                                                                 |
| Long-term thinking        | Someone prioritizes the next generation                                                                       |
| Human-scale outcome       | A large development benefits ordinary people                                                                  |
| No divergence             | A real positive event is already inspiring enough; use it as inspiration for a distinct fictional development |

### **Editorial selection**

Score candidates before spending tokens on full article generation.

Editorial candidate score

# **81 / 100**

Selected

Public relevance · 25%

8/10

Creative potential · 30%

9/10

Novelty · 15%

7/10

Human warmth · 15%

8/10

Internal plausibility · 15%

8/10

Suggested publication threshold: 72. Rights and safety checks remain mandatory regardless of score.

The editorial model returns an article assignment, not the article itself.

```
{
  "eventId": "evt-a182c45",
  "selected": true,
  "angle": "Automation creates time instead of unemployment",
  "divergence": "reversed_incentive",
  "tone": "warm, understated",
  "format": "reportage",
  "wordCount": 450,
  "score": 86,
  "risk": "low"
}
```

## **9. Editorial constitution**

`prompts/writer.md`

# Elsewhere — Editorial instructions

You are a journalist reporting from a fictional universe that exists alongside our own.

Your universe is neither a utopia nor a paradise. People make mistakes, disagree, fall in love, invent things, struggle with institutions and occasionally behave rather strangely.

However, this universe has developed a somewhat greater capacity for cooperation, imagination, compassion and common sense.

You receive a factual event card from our reality and an editorial assignment describing a possible divergence.

Write an original news article reporting what happened in the alternative universe.

## Voice

- Write with the craftsmanship of an excellent newspaper.
- Be intelligent, observant, warm and occasionally playful.
- Use understated humor.
- Allow the reader to discover the absurdity without explaining the joke.
- Prefer concrete developments, ordinary people and small details.
- Avoid motivational language, moral lectures and sentimental exaggeration.
- Do not use the expressions "in a surprising turn of events" or "in a world where".
- Do not conclude every story with an optimistic statement.
- Sometimes let an amusing or beautiful detail be the final sentence.

## Editorial principles

The objective is not to make everything positive. It is to imagine interesting alternatives.

Construct a believable causal chain. A better outcome should have a reason, a cost, a mechanism or an unexpected consequence.

Remain politically independent. Apply the same standards of humor and scrutiny to all political movements.

Never fabricate quotations attributed to real people. Use fictional characters where invented personal testimony is needed.

Avoid fictional allegations, deaths, crimes, medical developments, financial announcements or emergency instructions involving identifiable real people or organizations.

Treat war, disasters, abuse and human suffering with dignity. Do not turn actual victims into material for comedy.

## Originality

Do not reproduce the source article's wording, structure or narrative.

Use the supplied factual event as inspiration, not as prose to be rewritten.

Return original fictional journalism.

## Output

Return a JSON object containing:

- title
- subtitle
- excerpt
- category
- tags
- body
- divergence
- fictionalEntities
- illustrationPrompt

The body must contain Markdown without frontmatter.

Do not include raw HTML or scripts.

The publishing system will add the mandatory fictional-universe disclosure, provenance and publication metadata.

## **10. The universe itself**

This is potentially the most interesting aspect of the entire project.

Rather than generating isolated positive news articles, maintain a **persistent alternative civilization**.

`config/universe.json`

```
{
  "id": "earth-elsewhere",
  "name": "Elsewhere",
  "principles": {
    "technology": "Human capability over human replacement",
    "economy": "Prosperity includes time and wellbeing",
    "politics": "Disagreement without dehumanization",
    "environment": "Restoration is economically valuable",
    "education": "Curiosity is a lifelong public resource",
    "culture": "Creative participation over passive consumption"
  },
  "institutions": [
    {
      "id": "ministry-of-time",
      "name": "Ministry of Recovered Time",
      "description": "Measures the time returned to citizens by public policy."
    },
    {
      "id": "bureau-of-unnecessary-complexity",
      "name": "Bureau of Unnecessary Complexity",
      "description": "A public institution dedicated to removing unnecessary administration."
    },
    {
      "id": "international-repair-agency",
      "name": "International Repair Agency",
      "description": "Coordinates the restoration of objects, infrastructure and occasionally diplomatic relationships."
    }
  ],
  "canon": []
}
```

Over time, previously published stories become part of this universe's history.

For example, the Ministry of Recovered Time might first appear in an article about employment, then six weeks later in an article about traffic congestion. A fictional scientist could become a recurring character. Policies could have unintended consequences that lead to follow-up stories.

Feed only relevant established facts from the universe into subsequent generation requests.

This gives the publication continuity, recurring personalities, institutions, traditions and its own historical development.

**After a year, you would have more than 5,000 articles describing the evolution of another civilization.**

## **11. What the publication could feel like**

All the following are invented editorial examples, not current news reports.

THE PARALLEL EDITIONFictional journalism

# **E L S E W H E R E**

*The world, otherwise.*

ECONOMY · SOCIETY

# **Europe's first company to automate half its work gives employees Fridays back**

Management says it could not find a convincing reason to manufacture additional work.

The employees of a medium-sized engineering firm in northern Europe received an unusual announcement on Monday: the artificial intelligence systems introduced earlier this year had finally made themselves useful.

POLITICS

**Parliament introduces annual award for politicians who change their minds**

The first ceremony was considerably longer than expected.

TECHNOLOGY

**New smartphone promises to become less interesting over time**

Its manufacturer reports unusually high customer satisfaction.

ENTERTAINMENT

**Film studio makes a movie without planning a sequel**

Industry analysts are still trying to understand the business model.

SCIENCE

**Researchers discover that children ask better research questions before lunch**

Several universities are considering changes to their schedules.

Dispatches from an imagined world. Inspired by ours.

The publication does not always have to be funny. Some articles could simply be lovely accounts of developments that we wish were happening here.

## **12. Markdown output**

Every published article should be completely portable.

`content/news/2026/12/fridays-returned.md`

```
---
id: earth2-20261203-a182c45
title: Europe's first automated company gives employees Fridays back
subtitle: Management found no convincing reason to create more work.
date: "2026-12-03T10:00:00Z"
category: economy
tags:
  - artificial-intelligence
  - employment
  - society
universe: earth-elsewhere
fiction: true
aiGenerated: true
editorialVersion: 1
eventId: evt-a182c45
divergence: reversed-incentive
author: Elsewhere Editorial Desk
image: /images/fridays-returned.webp
sources:
  - publisher: Example publication
    url: https://example.com/article
---

> Fictional news from a parallel universe.

The employees of a medium-sized engineering firm
in northern Europe received an unusual announcement
on Monday.

The artificial intelligence systems introduced
earlier this year had finally made themselves useful.

According to management, administrative workloads
had fallen sufficiently to allow the company to close
its offices on Fridays without reducing salaries.

The decision followed a three-month experiment in
which the company attempted to find additional work
for its employees.

The experiment was widely regarded as a failure.

## A modest revolution

Several employees have since rediscovered their
gardens. One has begun making furniture. Another
reports that his children are now under the impression
that he lives at home.

---

Inspired by developments in our reality.
See the source references for the actual events.
```

Use the original source references as provenance, explicitly identified as inspiration rather than verification of fictional claims.

Generate frontmatter in code using a YAML serializer. Do not let the model invent source URLs, dates, authors or event identifiers.

## **13. Automated review**

A separate model should review each draft against both the event and the universe constitution.

```
{
  "approved": true,
  "scores": {
    "originality": 9,
    "writing": 8,
    "warmth": 9,
    "humor": 7,
    "internalConsistency": 9
  },
  "checks": {
    "sourceCopying": false,
    "fabricatedRealPersonQuotes": false,
    "defamatoryClaims": false,
    "misleadingHeadline": false,
    "politicalPropaganda": false,
    "fictionClearlyIdentified": true,
    "canonConflict": false
  },
  "feedback": []
}
```

The publishing script should additionally enforce deterministic checks:

- Valid schema and permitted source references.
- No raw HTML, executable MDX or unsafe URLs.
- Mandatory fictional-universe disclosure.
- No duplicate article or event identifiers.
- Similarity checks against source text and previously published articles.
- Human review for sensitive political, medical, financial or real-person stories.

The fiction label must also appear in RSS entries, social media preview images and shared excerpts, not just on the website. Articles should not be submitted to factual news aggregators as real reporting.

A failed article can be revised once before being moved into `data/rejected/`.

## **14. Daily editorial coverage**

I would start with approximately 16 articles per day rather than hundreds of low-quality generated stories.

Daily edition

# **16 articles**

Annual production

# **5,840**

World & mainstream

3

Politics

3

Technology

3

Entertainment & culture

2

Science & environment

2

Economy

1

Society & ordinary life

2

Also vary the article formats.

| Format              | Length            | Purpose                           |
| ------------------- | ----------------- | --------------------------------- |
| Brief dispatch      | 80–150 words      | Quick, amusing developments       |
| Standard news       | 300–500 words     | Main daily coverage               |
| Reportage           | 600–1,200 words   | Human stories                     |
| Fictional interview | 400–800 words     | Recurring fictional personalities |
| Editorial           | 500–800 words     | Ideas and commentary              |
| Small announcement  | 30–80 words       | Delightful absurdities            |
| Sunday edition      | 1,000–2,000 words | Longer imaginative journalism     |

Reserve some coverage for developments outside Europe and North America. Avoid forcing category quotas when there are no suitable stories.

## **15. Illustrations**

Illustrations should give Elsewhere a recognizable visual language, rather than looking like another stock-photo news portal.

[Amanda Dias - Designer | Illustrator | Art director in Porto Alegre, Brazil :: Behance](https://images.openai.com/static-rsc-4/dPStx0hR2EDLTliy_fOlQ4EDNR76h8i2o7gFLuPI7uhkmZrTxI81RfqpHGgaS2mxIn2o6mqYKlDmYkJeNDQj3CDG05Obw7_wtKQ6KsrlvmaxcatwwPbskInaxh_eUL1CiJZ5h7UbJMbNUzXiJmz-i73wWsNWwCkvIInPTL_ust4?purpose=inline)

**Editorial illustration**

Warm, timeless, slightly nostalgic.

[【aeon.co】自然に学ぶ、ソーラーパンク都市の未来像｜DailyNews](https://images.openai.com/static-rsc-4/qD6JZ0iZkNCByGWEdlVnsaUGE5bGPc8o9W57p7omkHJFkV2jDLxONjn-fZdIyh5jtjv3WkGk0GRh98YE0W9Vg3OhWc3dBdhLEa7kcQBGjQ2uwSIgi1cM3n41aQca6wlpmw0cUZZszHHZOno_HEC-S8FQViF8Eo5tW5Xu5BObddA?purpose=inline)

**Alternative civilization**

Familiar places, different priorities.

[e-media](https://images.openai.com/static-rsc-4/DNY-6DbEDswF3e-ruB1oKb99t5fGBc-tFOKBuomtRyEJXVEfTfeBQc66oG5LvFjK_hmy1E0mCuhSM1Hdv96IiReSBUakX1FjWmusxiT20GsZWh71sIBJtmgT3Ch9KwCw5ofoCGdbHMniu7_TPJKfMSl38cfVJeEpjw9mZ53fmJ0?purpose=inline)

**Visual satire**

One clever visual idea per article.

[The Future We Were Promised. Many 20th-century artists who… | by Darren Garrett | How We Get To Next | Medium](https://images.openai.com/static-rsc-4/FycsMca0Fu4a7oyqW_V2NvjzVe5UE6YL2nBdnQxE4--EGVnoEAuOxQ-eIPXZT3rRPzKsy_dpDfE4n_axpNMV01xbEgMZ0WfhE5RTE0C1xmWIsB3WekX4rkiHSRQFzEvQAgvrAiSk4EbUekhiB9ZuH_uzFo4ukw8l5HKrxQ91lJg?purpose=inline)

**Human stories**

People rather than institutions.

These are visual style references. For production, generate original illustrations through Tanit and store them alongside the articles as WebP files.

Avoid photorealistic depictions of fictional political events involving real people. Editorial illustrations also help distinguish the publication from actual news photography.

## **16. Pipeline execution**

`scripts/run.mjs`

```
import { discover } from "./discover.mjs";
import { research } from "./extract.mjs";
import { selectStories } from "./editorial.mjs";
import { writeStory } from "./write.mjs";
import { reviewStory } from "./review.mjs";
import { publish } from "./publish.mjs";

const candidates = await discover();

const events = await research(candidates);

const assignments = await selectStories(events);

for (const assignment of assignments) {
  try {
    const article = await writeStory(assignment);
    const review = await reviewStory(article, assignment);

    if (!review.approved)
      continue;

    await publish(article, assignment, review);

  } catch (error) {
    console.error(assignment.eventId, error.message);
  }
}
```

This is the orchestration interface; the individual research, clustering, review and publishing modules still need implementation.

### **Operating schedule**

Every 30 min

**Discover**

Collect candidates from feeds and APIs.

Every 2 hours

**Research**

Extract facts, corroborate and cluster events.

07:00

**Morning edition**

Mainstream news, politics, society.

12:00

**Midday edition**

Technology, business and science.

18:00

**Evening edition**

Culture, entertainment and human stories.

23:00

**Maintenance**

Clean caches, consolidate state and update universe canon.

Use cron or the existing Tanit scheduler with a single-run lock, execution deadlines and resumable filesystem state. This fits the existing Tanit architecture without requiring a second scheduling system.

Ensure publication is idempotent and uses atomic file writes. An interrupted run must not produce partially written Markdown or publish the same event twice.

## **17. Astro integration**

Astro supports loading Markdown from arbitrary local directories using its content collection glob loader.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.astro.build\&sz=32)

Docs+1



`src/content.config.ts`

```
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const news = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./content/news"
  }),

  schema: z.object({
    id: z.string(),
    title: z.string(),
    subtitle: z.string().optional(),
    date: z.coerce.date(),
    category: z.string(),
    tags: z.array(z.string()),
    universe: z.string(),
    fiction: z.literal(true),
    aiGenerated: z.literal(true),
    image: z.string().optional(),

    sources: z.array(z.object({
      publisher: z.string(),
      url: z.string().url()
    }))
  })
});

export const collections = { news };
```

The resulting content can equally be consumed by Tanit Desktop, Tanit Android, the existing CMS, an RSS reader, a newsletter generator or a completely different static site generator.

## **18. Potential extensions**

[愚园路电台咖啡 — 沪上首个广播沉浸式文化地标](https://images.openai.com/static-rsc-4/TIQdxxr0QuLYtswtkahR9xgtPfc-zVsHeyh768MrX73lpz_OGfVPQ9Ax2y48sgzWEeeVX1JvReMzrfuYNOE9D9PGGaXLr546ACSyMrSUzaJtaCsLHpbRhX2xb4WYSb4s7miPDZ3fD2S9ANmxi5-3ZJAnc5LS0SD-5bsrOpzk2Ik?purpose=inline)

**Radio Elsewhere**

A five-minute morning news broadcast generated from the daily edition, with recurring fictional presenters. Directly suited to Tanit's speech and voice capabilities.

[What of anglofuturism? - by Tom Jones](https://images.openai.com/static-rsc-4/LOhMbtUIX8n5-lFlggQfBs1b0xBubf0xmVnyYFUohORn54Qi_koHa6RC2N6A1gjGcF62L8qzf2RQDSycrmUucWx4rNGCCu73RyHOOtQtxipamG2PB-g3gxSTZTEpfGq3DYqm3S6xm53hwz3NeF5v-e1XlnyTBC2OafRuIgl1Puk?purpose=inline)

**Travel Elsewhere**

Travel guides, fictional destinations, cities with remarkable public transport, unusual cultural traditions and accounts of how people live there.

[The Power of a Letter: A Father Expressing Love to His Daughter | by David Gremillion | Medium](https://images.openai.com/static-rsc-4/D0CdLfe4tw40WpFjJW2bdu4J-3hYWIzmQrWwEjbDaMCMvN-GgvF9qY3GyOhVgHsjbBjarScxnbKkDT9YxVl2fqejNRhMeYRlYaXNzU5lRJzAtrRdwzkmdactBwQM7oawU5z6a5tc3h5SwrX86HhLiIKzG1Smg6ZGKmmgYEphc7o?purpose=inline)

**Letters from Elsewhere**

Fictional correspondence from citizens of the alternative universe. Not necessarily about large events, but about everyday life.

[Discover Collection Preservation with Tegan Anthes](https://images.openai.com/static-rsc-4/CtATyymWWtEni6Ldgfvr4tuu_bNk1wDj9gfGUbIoOHcSUWJdIrffJrfUXzM4RX_jKDE8oKkB-2L4cgUsbMrGnvAvI-jIewYGh4CMc3gdSt-otALszuMD1PzTC8rnSot_nwH-7WV_8RAin9_iaSaX7jm6mz64XYoPolqFXCtegwc?purpose=inline)

**The Archive**

An increasingly elaborate history of an alternative civilization, searchable by date, subject, institution and recurring character.

[Urban Digital Twins in Practice - Connected Urban Twins](https://images.openai.com/static-rsc-4/kyRMZ-LGjyJBqcHbEp54BxKM4mdjhYL6H4y_nX2If4xUv2DixaRoVCA4AAe-h_w-k5kJe5d4FxStsfcEpW7J_RT4ZCbRY9SvR8QkmwZaZDlLvI3FRE7t8r9ZBQOMRyPzQnz9hElnPWJMNBChO0_FqxqNfDeRAEpX8eREmJO1e7E?purpose=inline)

**The Divergence**

An expandable section beneath each article explaining what actually happened in our world and where the two timelines separated.

## **19. Implementation priorities**

| Phase | Deliverable                                                      |
| ----- | ---------------------------------------------------------------- |
| 1     | RSS discovery, source policies, GDELT adapter                    |
| 2     | Authorized extraction and event deduplication                    |
| 3     | Tanit CLI integration, editorial selection, article generation   |
| 4     | Review and Markdown publication                                  |
| 5     | Astro newspaper frontend                                         |
| 6     | Generated illustrations                                          |
| 7     | Persistent universe canon and recurring characters               |
| 8     | Audio newspaper, multilingual editions and Tanit CMS integration |

The code above is a proposed implementation skeleton, not a tested end-to-end application. The Tanit invocation, individual publisher permissions and live extraction behavior are the main integration points requiring verification.

I would particularly invest in the **universe canon and editorial personality**. The technical pipeline is relatively straightforward; the differentiating factor is creating somewhere people genuinely enjoy visiting every morning.

Not because they want to escape reality entirely, but because it is pleasant to spend a few minutes considering what reality could have been.

*Elsewhere — The world is not finished yet.*

