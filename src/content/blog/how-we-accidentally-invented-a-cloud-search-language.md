---
title: 'How We Accidentally Invented a Cloud Search Language'
seoTitle: 'We Accidentally Invented a Search Language'
date: 2025-05-14
slug: 'how-we-accidentally-invented-a-cloud-search-language'
description: 'How we turned our search bar into a domain-specific language using Peggy instead of regex, solving complex parsing challenges for cloud resource queries.'
categories: ['Cloud']
writtenFor: 'CloudQuery'
tags: ['Parsing', 'DSL', 'Engineering', 'JavaScript']
heroImage: '/images/blog/how-we-accidentally-invented-a-cloud-search-language/thumb-1d67fbef.webp'
heroAlt: 'Two men testing a small machine on a workshop bench'
canonicalUrl: 'https://www.cloudquery.io/blog/we-built-a-search-language-for-cloudquery'
tldr: 'A "simple" search bar turned into a full domain-specific language (DSL) for cloud queries. Regex melted. Peggy rescued us. Along the way we learned more about Chomsky, compilers, and a few surprises about UX.'
marginNotes:
  - type: see
    at: support full-text search (FTS) and logical expressions
    text: The full-text search behind this bar runs on ClickHouse. We wrote up how we built it the next day.
    post: why-and-how-we-built-our-own-full-text-search-engine-with-clickhouse
  - type: term
    at: Parsing Expression Grammars (PEGs)
    text: a grammar where alternatives are tried in order and the first match wins, so every input has at most one parse.
    term: PEG
  - type: quote
    at: We jumped from Type 3 (regex) to Type 2 (PEG.js)
    text: Peggy is the successor of PEG.js.
    by: Peggy's README. PEG.js hasn't had a release since 2016
    url: https://github.com/peggyjs/peggy
  - type: aside
    at: still shapes how we think about parsing
    text: Noam Chomsky, "On certain formal properties of grammars," Information and Control 2, June 1959, pp. 137-167. The paper that sorts grammars into types 0 to 3.
    url: https://doi.org/10.1016/S0019-9958(59)90362-6
heroVideo: '/images/blog/how-we-accidentally-invented-a-cloud-search-language/archival-f7b627b0.mp4'
mastheadImage: '/images/blog/how-we-accidentally-invented-a-cloud-search-language/archival-f7b627b0.webp'
---

_Co-authored with Christopher Duflo at CloudQuery._

All we wanted was a box where you could type something like:

```bash
(type:ec2 AND region:us-west-2) OR "production database"
```

...and instantly see matching assets across AWS, Azure, and GCP. Easy, right?

Turning that vision into reality meant building more than a search bar. It meant inventing a mini language - one that was intuitive for users to write, easy to validate, and flexible enough to support full-text search (FTS) and logical expressions. We thought we could hack it together with some regular expressions.

We were wrong.

Users see a search bar. Underneath, it's a small programming language.

We wanted FTS + structured queries for our asset inventory, but what looked simple quickly became a deep parsing challenge.

![Demo of CloudQuery's full-text search, highlighting instant querying across millions of cloud asset records within the asset inventory.](/images/blog/we-built-a-search-language-for-cloudquery/image1.gif)

## Regex experiment - unreadable and fragile

At first, it worked fine for simple filters like: `region:us-east-1`

However, this quickly exploded the complexity:

- How do we validate nested parentheses?
- What happens when a user forgets a closing `)`?
- How do we differentiate "quoted strings" from field pairs?
- What about AND, OR, and NOT precedence?
- Nested logic: `(type:ec2 AND region:us-west-2)`?

Plus, it was nearly impossible for human beings to read. Every tweak to support a new requirement - nested groups, quoted strings, AND/OR precedence - felt like defusing a bomb. One change would fix one edge case and break five others.

Regex excels at straight-line patterns. It shines when you want to match an email or a simple field:value pair. But once you ask it to balance tokens or obey operator precedence, things crumble. We ran into three core headaches:

- **Nesting**: Regex can't reliably match balanced parentheses without insane hacks. Once you try, maintenance becomes a nightmare.
- **Logical operators**: Handling AND, OR, NOT in the right order forced us into nested lookarounds that barely worked.
- **Opaque errors**: A malformed input like `(type:ec2 AND` would trigger a generic "no match" response. Zero guidance on what to fix.

## Peggy

That's when we discovered [Peggy](https://peggyjs.org/), a parser generator that lets you define a grammar using Parsing Expression Grammars (PEGs) and compiles it into a working parser.

Peggy clicked immediately.

Instead of juggling brittle regex patterns, we wrote formal grammar rules like:

```bash
Expression = head:Term tail:(_ ("AND" / "OR") _ Term)* { ... }
```

Want proof? This is the AST for `(type:ec2 OR type:rds) AND region=us-west-2`:

```json
{
	"kind": "and",
	"left": { "kind": "or", "...": "..." },
	"right": { "kind": "comparison", "field": "region", "value": "us-west-2" }
}
```

It was easier to write and easier to read. Peggy gave us:

- A structured grammar we could reason about
- Syntax error feedback for invalid expressions
- An Abstract Syntax Tree (AST) to programmatically analyze and transform user input

Here's a fundamental part of our grammar - how we handle comparison expressions like `region="us-west-2"` or `instance_count>5`:

```javascript
ComparisonExpression = identifier:Identifier _ op:ComparisonOperator _ value:Value? finalSpace:_ {
    const isListValue = value && (value.kind === 'list-expression');
    const isQuotedValue = value && (value.kind === 'quoted-string');
    const hasTrailingSpace = finalSpace && finalSpace.length > 0;

    let isValueComplete = false;

    if (isListValue) {
        isValueComplete = value.complete;
    } else if (isQuotedValue) {
        isValueComplete = value.complete;
    } else {
        isValueComplete = (!!value && hasTrailingSpace);
    }

    return {
        kind: 'comparison-expression',
        identifier,
        identifierLocation: identifier.location,
        op: op.value,
        opLocation: op.location,
        value: value === null ? undefined : value,
        valueLocation: value ? value.location : undefined,
        position: location(),
        text: text(),
        complete: isValueComplete,
        context: 'value'
    }
}
```

This rule matches expressions like `region="us-west-2"` and builds a structured object with the field, operator, and value. It also tracks position information for syntax highlighting and validation, as well as completeness for conversion to a chip in the filter bar.

![How a search query is parsed: the input string goes to the lexer, which breaks it into tokens; the PEG engine (Peggy) applies the grammar rules and operator precedence; that produces an abstract syntax tree; the planner walks the tree; and out comes a query plan, often SQL.](/images/blog/how-we-accidentally-invented-a-cloud-search-language/parsing-pipeline.svg)

1. **Input String** - You type your query
2. **Lexer** - Breaks the string into tokens - identifiers, operators, parentheses, quoted strings
3. **PEG Engine** - Peggy applies grammar rules, recognizes structures, enforces operator precedence
4. **AST (Abstract Syntax Tree)** - Tree representation where each node is a chunk of meaning
5. **Planner** - Walks the AST and figures out how to execute it efficiently
6. **Query Plan** - Concrete plan (often SQL) that the engine will run

## Chomsky and Compilers

By this point, it was clear: we weren't just building a search bar. We were designing a [domain-specific language (DSL)](https://en.wikipedia.org/wiki/Domain-specific_language) for querying cloud infrastructure.

![Black-and-white studio portrait of a young Noam Chomsky in round clear glasses, a tweed jacket and a dark tie.](/images/blog/how-we-accidentally-invented-a-cloud-search-language/noam-chomsky-in-1961-two-years.webp 'margin: Noam Chomsky in 1961, two years after the grammar paper. Wikimedia Commons, public domain.')

It turns out our journey from regex to formal grammar has deep theoretical roots. In the 1950s, linguist [Noam Chomsky developed a hierarchy of formal grammars](https://en.wikipedia.org/wiki/Chomsky_hierarchy) that still shapes how we think about parsing and language processing today.

| Level  | Nickname              | What it can describe                   | Examples                                           |
| ------ | --------------------- | -------------------------------------- | -------------------------------------------------- |
| Type 3 | **Regular**           | Single-layer patterns, no nesting      | Regex, log filters                                 |
| Type 2 | **Context-free**      | Balanced or nested structures          | SQL, most programming languages, our PEG.js parser |
| Type 1 | **Context-sensitive** | Patterns that depend on nearby context | Some natural-language processors                   |
| Type 0 | **Unrestricted**      | All computable structures              | Full Turing-complete languages                     |

We jumped from Type 3 (regex) to Type 2 (PEG.js) so we could support nested parentheses, operator precedence, and clean error handling without hand-written hacks.

![Chomsky's grammar hierarchy as nested sets: Type 3, regular, sits inside Type 2, context-free, inside Type 1, context-sensitive, inside Type 0, unrestricted. CloudQuery's search language moved from Type 3 (regex) to Type 2 (PEG.js) to support nested parentheses and operator precedence.](/images/blog/how-we-accidentally-invented-a-cloud-search-language/chomsky.svg)

Our first approach with regex operated at Type 3 (Regular Grammar) level, which worked fine for simple `field:value` matching. But as soon as our users needed nested parentheses and logical operators with precedence rules, we hit a wall.

## Lessons Learned

What surprised us most was that a problem that started as "let's build a better search bar" led us straight into the intersection of computer science, linguistics, and cognitive science.

This isn't a coincidence. The fundamental challenge of cloud infrastructure - managing complexity through abstraction - mirrors the challenges of human language itself. Both require systems that can express complex ideas through the composition of simpler elements.

## Final Thoughts

What started as a UI improvement turned into a system design problem. Along the way, we ended up relearning a lot of language theory.

1. **Regex is not a parser.** Don't try to write your own unless you're doing something trivially simple.
2. **Use a parser generator.** Tools like Peggy make it easier to define a grammar and maintain it.
3. **Design like a language.** If your UI input is complex, it's probably a DSL - treat it as such.
4. **Humanities are not optional.** Understanding syntax, ambiguity, and user language is key to building better tools.

Our implementation handles various expression types:

- Simple field queries: `region=us-west-2`
- Text searches: `"production database"`
- Logical operators: `ec2 AND production`
- Parenthesized groups: `(type:rds OR type:aurora) AND environment:prod`
- List operations: `region IN (us-west-1, us-west-2, us-east-1)`
- Negation: `NOT type:s3`

The next time you're tempted to reach for regex to parse complex input, remember: you might actually be building a language. Give parser generators like Peggy a look - your future self will thank you.
