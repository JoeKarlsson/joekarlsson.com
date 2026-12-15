---
title: 'Connect DBeaver to Salesforce: Check Your Data Before Your Agent Does'
seoTitle: 'Connect DBeaver to Salesforce with Connect AI'
date: 2026-12-02
slug: 'connect-dbeaver-salesforce-connect-ai'
description: 'Connect DBeaver to Salesforce and other apps through CData Connect AI, check the real values in a field, then give an AI agent the same connection.'
categories: ['AI']
writtenFor: 'CData'
tags: ['dbeaver', 'salesforce', 'sql', 'mcp', 'ai-agents', 'tutorial', 'cdata']
heroImage: '/images/blog/connect-dbeaver-salesforce-connect-ai/thumb-2efe00b2.webp'
heroAlt: 'Three prospectors crouch by a stream and peer into a gold pan, Rockerville, Dakota, 1889'
canonicalUrl: 'https://www.cdata.com/blog/connect-dbeaver-salesforce-connect-ai'
faq:
  - question: 'Can DBeaver connect to Salesforce?'
    answer: "Yes, in three ways. DBeaver PRO, the paid edition, includes its own Salesforce driver. In DBeaver Community Edition, you can add the Connect AI JDBC driver once in Driver Manager and connect Salesforce in Connect AI, as this guide shows. Or you can pick the CData Salesforce driver in DBeaver's Connect to a database window."
  - question: 'Can DBeaver connect to NetSuite and other apps?'
    answer: "Yes. Any app you connect in Connect AI appears in DBeaver under the same connection, as its own catalog of tables. CData also has per-app drivers, including NetSuite and Microsoft Dynamics 365, in DBeaver's Connect to a database window."
  - question: 'Is the per-app CData driver for DBeaver free?'
    answer: "Not after the trial. Each per-app CData driver has a 30-day free trial from DBeaver's connection form, and annual single-developer licenses start at US$99, depending on the driver. DBeaver Community Edition itself is free and open source. Connect AI has a free Developer Edition."
  - question: 'Do I need a paid edition of DBeaver?'
    answer: 'No. Everything in this guide works in the free DBeaver Community Edition, and DBeaver says the per-app CData drivers are coming to DBeaver PRO in a later release.'
  - question: 'Is the AI agent read-only?'
    answer: "It is when you limit its tools. With the ?ops= list in this guide, Connect AI's MCP server offers only the lookup tools and queryData, which runs SELECT queries only. Without that parameter, the server can also offer tools that insert and update records."
tldr: 'Before you filter on a field in Salesforce, NetSuite, Jira or Zendesk, list every value it actually holds. I connected DBeaver to our Salesforce data through Connect AI and found 10 spellings of three lead-source names, and my report had been missing seven of them. This guide sets up the Connect AI JDBC driver in the free DBeaver Community Edition, gives you three queries that find variants and blanks, and hands the same connection to an AI agent over MCP with read-only tools.'
contentNotice: 'Originally published on the [CData blog](https://www.cdata.com/blog/connect-dbeaver-salesforce-connect-ai).'
---

I've worked around databases for about 15 years and had somehow never used DBeaver much. Then I pointed it at our Salesforce data through CData Connect AI to sanity-check a marketing report I run, and one query came back with 10 spellings of three lead-source names. My report had been missing every lead tagged with seven of them. Not ideal.

The same thing is probably sitting in your data. Before you write a filter against business data, or hand that data to an AI agent, look at what's actually in the field. Status, stage, category, and source fields in apps like Salesforce, NetSuite, Jira, and Zendesk often hold values nobody planned for, and a filter built from memory misses them. This guide shows you how to connect [DBeaver](https://dbeaver.io/), the free, open-source database tool, to the apps you build on through [Connect AI](https://docs.cloud.cdata.com/en/docs), see every value a field holds, and then give an AI agent the same connection.

> ### At a glance
>
> - **What it is:** CData Connect AI presents each app you connect (CRM, ERP, ticketing, billing, spreadsheets, and more) to DBeaver as tables, through one Java Database Connectivity (JDBC) connection.
> - **Step 1:** Connect DBeaver to Connect AI with the Connect AI JDBC driver.
> - **Step 2:** Query the values in the field you're about to filter on, in any app.
> - **Step 3:** Build the filter from what's there, or give the same connection to an AI agent over the Model Context Protocol (MCP), limited to read-only tools.
> - **Only need one app on your own machine?** CData's per-app drivers are in DBeaver's Connect to a database window. See the per-app driver section.
> - **Tested:** November 2026, on DBeaver Community Edition.

![DBeaver connects to CData Connect AI over JDBC, and an AI agent (any MCP client) connects to the same Connect AI account over MCP with read-only tools. Connect AI reaches Salesforce, NetSuite, Jira and Zendesk, so both see the same apps with the same email and token.](/images/blog/connect-dbeaver-salesforce-connect-ai/one-connection.svg)

## Why look at the real data before you build

Looking at the data before you write code, or before an agent writes it for you, catches the problems that don't throw errors:

- **Spelling and format variants.** `Closed Won`, `closed-won`, and `Won` in the same field, so a filter on one misses the rest.
- **The label you see versus the value that's stored.** The app's screen can show one name while the field stores another, and a filter on the screen label finds nothing.
- **Placeholder values.** `N/A`, `Unknown`, `TBD`, and `-` look like real data and split your counts.
- **Test records in production.** Fake signups, QA tickets, and demo accounts end up in every total.
- **Duplicates.** The same customer twice, under a slightly different name or email.
- **Archived or deleted records.** Many apps keep closed or soft-deleted rows in the same table, so "all open items" can include ones nobody sees in the app.
- **Empty fields.** Records with an empty field drop out of every filter on a value.

Choice fields are a common source of the first problem: a Salesforce picklist (a field with a set list of choices) that isn't restricted [accepts new values written through the API](https://docs.gearset.com/en/articles/2964854-resolving-data-deployment-errors-invalid_or_null_for_restricted_picklist).

![Oprah You Get a Car meme: Oprah shouting "You get a new picklist value! Everybody gets a new picklist value!"](/images/blog/connect-dbeaver-salesforce-connect-ai/meme-oprah-you-get-a-car.webp)

Dani Moran, a Technical Account Manager at CData who uses DBeaver for prospect demos and troubleshooting, puts it this way:

> "Sometimes I need to test some code with a filter/parameter, and I don't know the appropriate values to filter for offhand, and DBeaver's GUI makes diving for that a lot easier."

AI agents hit the same problem. They [guess picklist values](https://www.cdata.com/blog/build-salesforce-applications-using-claude-code-and-mcp) when nobody shows them the real ones. On a write, the app may reject the bad value. On a read, [the query runs without errors and misses records](/blog/ai-gateway-data-access-layer/), and nothing in the output flags it.

## How to connect DBeaver to Salesforce and your other apps with Connect AI

**Before you start, you need:**

- A Connect AI account. There's a free [Connect AI Developer Edition](https://www.cdata.com/blog/connect-ai-developer-edition-python-sdk-cli).
- A login for each app you connect. Some apps need a one-time approval from an admin first. In Salesforce, for example, an admin installs the CData connector once, as the [Salesforce setup guide](https://docs.cloud.cdata.com/en/Data-Sources/Salesforce) explains.
- DBeaver Community Edition ([download DBeaver](https://dbeaver.io/download/)). Its Windows and macOS installers [include Java](https://dbeaver.com/docs/dbeaver/Installation/). On Linux, install Java first.

Connect AI isn't in DBeaver's built-in list of CData drivers, so you add the Connect AI JDBC driver once yourself.

1. **Connect your apps in Connect AI.** On the [Sources page](https://docs.cloud.cdata.com/en/Sources), add the apps you work with, such as [Salesforce](https://docs.cloud.cdata.com/en/Data-Sources/Salesforce), [NetSuite](https://docs.cloud.cdata.com/en/Data-Sources/NetSuite), [Jira](https://docs.cloud.cdata.com/en/Data-Sources/JIRA), [HubSpot](https://docs.cloud.cdata.com/en/Data-Sources/HubSpot), or [Zendesk](https://docs.cloud.cdata.com/en/Data-Sources/Zendesk), and sign in to each. Each app shows on the Sources page once it connects.
2. **Create a personal access token.** In Connect AI, click your name in the bottom-left corner, choose **Settings**, and create a [personal access token](https://docs.cloud.cdata.com/en/Settings/Personal-Access-Tokens). DBeaver uses it as the password for Connect AI. Copy it right away, because Connect AI shows it only once.
3. **Download the driver.** Get the latest `connect-jdbc` JAR (Java archive) file from [CData's Maven repository](https://maven.cdata.com/p/jdbc/cdata/connect-jdbc/). It's the driver DBeaver loads to talk to Connect AI.
4. **Add the driver in DBeaver.** Open **Database → Driver Manager** and click **New**. On the **Settings** tab of the Create new driver dialog, enter these values, then add the JAR on the **Libraries** tab and click **OK** ([DBeaver's Driver Manager docs](https://dbeaver.com/docs/dbeaver/Driver-Manager/) cover the dialog):

| **Setting**  | **Value**                          |
| ------------ | ---------------------------------- |
| Driver name  | CData Connect AI                   |
| Class name   | `cdata.jdbc.connect.ConnectDriver` |
| URL template | `jdbc:connect:AuthScheme=Basic;`   |
| Driver type  | Generic (the default)              |

Leave **No authentication** unticked, so the connection form shows user and password fields. The **Find Class** button on the Libraries tab can fill in the class name, and if it finds nothing, type it yourself.

5. **Create the connection.** Open **Database → New Database Connection**, type CData Connect AI in the search box, pick the driver you created in step 4, and click **Next**. In the **Authentication** section, enter your Connect AI email as the Username and your token as the Password, then click **Test Connection**. When DBeaver confirms the connection, click **Finish**, and the connection appears in the Database Navigator.

![DBeaver's Connect to a database window. The search box contains CData Connect AI, and the list shows the CData Connect AI driver created in step 4.](/images/blog/connect-dbeaver-salesforce-connect-ai/12-new-connection-search-connect-ai.webp)

![DBeaver's connection form for CData Connect AI. The JDBC URL field shows jdbc:connect:AuthScheme=Basic;, and the Authentication (Username/password) section has empty Username and Password fields.](/images/blog/connect-dbeaver-salesforce-connect-ai/13-connection-form-connect-ai.webp)

The [Connect AI JDBC docs](https://docs.cloud.cdata.com/en/Clients/JDBC-Client) also cover signing in with OAuth instead of a token. If you use another JDBC-based SQL client instead of DBeaver, the same driver class, URL, email, and token apply; only the screens differ.

## Explore your data model in DBeaver

Each app you connect in Connect AI appears in DBeaver's Database Navigator as its own catalog under the one connection. Objects become tables and fields become columns: deals and contacts in a CRM, issues in Jira, tickets in Zendesk, invoices in NetSuite.

<!-- vale JoeKarlsson.FillerWords = NO -->

For Dani, the data model is where DBeaver's interface helps most: "I just expand the connection in the panel on the left." That panel is the Database Navigator. From there, Dani says, "I can get a snapshot of the model really quickly, and shoot off quick queries to drill down to some values I might need."

<!-- vale JoeKarlsson.FillerWords = YES -->

Expand the connection, then an app, then **Tables**, and pick an object. You get every field with its type. Here's Salesforce's Lead object as an example:

![DBeaver's Database Navigator showing the Lead table's columns from Salesforce through Connect AI, including FirstName, Company, Email, and LeadSource as VARCHAR(255).](/images/blog/connect-dbeaver-salesforce-connect-ai/21-navigator-lead-columns.webp)

**Optional:** if your Connect AI account has more apps than you need in DBeaver, a [navigator filter](https://github.com/dbeaver/dbeaver/wiki/Configure-Filters) on the connection shows only the catalogs you pick.

## Find the real values before you write the filter

Open an SQL editor on the connection and list the values the field contains. Swap in your own catalog (the name of the app's connection in Connect AI), schema, table, and field. DBeaver's Database Navigator shows all four:

```sql
-- Every value in the field, and how many records use each one
SELECT [YourField], COUNT(*) AS Records
FROM [YourConnection].[YourSchema].[YourTable]
GROUP BY [YourField]
ORDER BY COUNT(*) DESC;
```

That query shows every value in use, including rare variants of a common one and values you didn't know about. Two more checks find blanks and spelling variants:

```sql
-- Records where the field is empty (a filter on any value skips these)
SELECT COUNT(*) AS Blank
FROM [YourConnection].[YourSchema].[YourTable]
WHERE [YourField] IS NULL;

-- Every spelling that contains a word you care about
SELECT DISTINCT [YourField]
FROM [YourConnection].[YourSchema].[YourTable]
WHERE [YourField] LIKE '%word%'
ORDER BY [YourField];
```

Run them on whatever your code or agent will filter on: a deal stage in your CRM, an issue status in Jira, a ticket priority in Zendesk, a customer segment in a spreadsheet.

Here's that last check on CData's own Salesforce lead data, the query from the top of this post:

![DBeaver SQL editor connected to Connect AI. A query for lead sources containing ieee, tldr, or rundown returns 10 values: ieee, ieee ai, rundown, rundownai, therundownai, tldr, tldr-ai, tldrmarketing, tldr-tech, and www.therundown.ai.](/images/blog/connect-dbeaver-salesforce-connect-ai/20-query-results-drift.webp)

_CData's Salesforce lead data: one query for three lead-source names returned 10 spellings._

![Spider-Man Pointing at Spider-Man meme: one Spider-Man labeled tldr-ai points at another labeled tldr-tech](/images/blog/connect-dbeaver-salesforce-connect-ai/meme-spiderman-pointing.webp)

Then build the filter from the result. You have three options, depending on how much control you have:

- **Match the exact values you found** with an IN list. Precise, but it won't catch new spellings.
- **Match a pattern** like the LIKE example. It catches new spellings and sometimes values you didn't mean, so check what it returns.
- **Fix it at the source.** If you own the app, clean up the variants and restrict the field to a set list.

## Hand the same connection to an AI agent

The [Connect AI MCP server](https://docs.cloud.cdata.com/en/API/MCP) gives an agent the same apps you explored in DBeaver. [MCP](https://modelcontextprotocol.io/) is the open standard that AI apps use to call outside tools, and [any MCP client can use the server](/blog/connect-business-apps-meta-muse/). This example uses Claude Code.

- **What it can reach:** the same apps on your Connect AI account, with the same email and token you used for DBeaver.
- **What it can do:** adding `?ops=` to the server URL [limits the agent to the tools you list](https://docs.cloud.cdata.com/en/API/MCP). The list below allows only the tools that look up catalogs, schemas, tables, and columns, plus `queryData`, which runs `SELECT` queries only, [so the agent can read but not write](/blog/add-ai-agent-guardrails-mcp/).

Save this as `mcp.json`:

```json
{
	"mcpServers": {
		"connectai": {
			"type": "http",
			"url": "https://mcp.cloud.cdata.com/mcp?ops=get_catalogs,get_schemas,get_tables,get_columns,get_instructions,queryData",
			"headers": { "Authorization": "Basic ${CONNECT_AI_BASIC}" }
		}
	}
}
```

Then set `CONNECT_AI_BASIC` to your email and token, joined with a colon and Base64-encoded, and start Claude Code with that config. The config reads the token from that variable:

```bash
export CONNECT_AI_BASIC=$(printf '%s:%s' "you@example.com" "YOUR_TOKEN" | base64 | tr -d '\n')
claude --mcp-config mcp.json
```

### Prime the agent to check before it filters

An agent won't check a field's values unless you tell it to. Start the session with this primer, and replace the last line with your own question:

```text
You have read-only access to my business apps through the Connect AI MCP server.

Before you filter on any field, check what that field actually contains:
1. Use the Connect AI tools to find the right table and field. Don't guess names.
2. Query the distinct values in that field, with a count of records for each.
3. Show me the values, point out any that look like variants of the same thing (different spellings, casing, or prefixes), and note how many records have no value.
4. Ask me which values I mean before you write the filter.

My question: [your question]
```

The question can be about any app you connected. For example:

- "How many open support tickets are high priority?"
- "Which customers have an overdue invoice?"
- "How many Jira issues are waiting on review?"
- "Which deals moved to a won stage this quarter?"

With the primer, the agent should list the values before it answers your question. An illustrative reply, for a ticket-priority question, looks something like this:

```text
The priority field is Tickets.priority. Here's every value it holds:

  urgent   41
  high     318
  High     12
  normal   2,904
  low      655
  (blank)  73

"High" looks like a variant of "high". 73 tickets have no priority.
Should "high priority" include urgent, High, or the blank ones?
```

When I ran this primer with a question about deal stages, the agent did the same: it found the right field on its own, listed every value with a count, and asked which values I meant before it wrote a filter. If you use the primer often, put it in your agent's project instructions (for Claude Code, a `CLAUDE.md` file) so every session starts with it.

## Or run the connection on your own machine with a per-app CData driver

If you need only one app and want the connection to stay on your own machine, use a per-app CData JDBC driver instead. It runs in DBeaver on your machine and signs in to the app directly, with no Connect AI account in between, and DBeaver saves the connection's password on your machine. Since [the DBeaver and CData partnership](https://www.cdata.com/blog/cdata-jdbc-drivers-dbeaver-community-edition), these drivers are in DBeaver Community Edition's Connect to a database window: turn on **Show commercial drivers**, search for the app, and pick it.

![DBeaver's Connect to a database window. With Show commercial drivers checked, a search for Salesforce lists the CData Salesforce, Salesforce Data 360, Salesforce CRM Analytics, Salesforce Marketing, and Salesforce Pardot drivers, and picking CData Salesforce opens its connection form with a Start 30-day trial button.](/images/blog/connect-dbeaver-salesforce-connect-ai/dbeaver-cdata-salesforce-flow.webp)

For some apps, like Salesforce, DBeaver also lists its own driver from DBeaver PRO, the paid edition, and preselects it. The CData driver is the next one in the list.

Each per-app driver has a 30-day free trial from the connection form. CData's knowledge base articles on the [Salesforce driver in DBeaver](https://www.cdata.com/kb/tech/salesforce-jdbc-dbvr.rst) and the [NetSuite driver in DBeaver](https://www.cdata.com/kb/tech/netsuite-jdbc-dbvr.rst) cover the remaining steps.

## Troubleshooting

- **The Find Class button finds nothing.** Type `cdata.jdbc.connect.ConnectDriver` into Class name yourself, save, and reopen the driver.
- **Sign-in fails.** Check that the user is your Connect AI email and the password is the personal access token, not your Connect AI password.
- **The connection works but the Database Navigator is empty.** No app is connected in Connect AI yet, or a navigator filter hides it. Connect an app on the Sources page, then refresh the connection.
- **The MCP server returns HTTP 400.** Check the `?ops=` list. The server rejects tool names it doesn't recognize.

## Connect DBeaver to your apps with Connect AI

Start with the [Connect AI quick start](https://docs.cloud.cdata.com/en/Quick-Start-Guide?utm_source=cdata-blog&utm_medium=cta&utm_campaign=connect-ai&utm_content=connect-dbeaver-salesforce-connect-ai), connect the app that your next filter uses, and query its values in DBeaver before you write the filter.

## Frequently asked questions

**Can DBeaver connect to Salesforce?**

Yes, in three ways. DBeaver PRO, the paid edition, includes its own Salesforce driver. In DBeaver Community Edition, you can add the Connect AI JDBC driver once in Driver Manager and connect Salesforce in Connect AI, as this guide shows. Or you can pick the CData Salesforce driver in DBeaver's Connect to a database window.

**Can DBeaver connect to NetSuite and other apps?**

Yes. Any app you connect in Connect AI appears in DBeaver under the same connection, as its own catalog of tables. CData also has per-app drivers, including NetSuite and Microsoft Dynamics 365, in [DBeaver's Connect to a database window](https://www.cdata.com/blog/cdata-jdbc-drivers-dbeaver-community-edition).

**Is the per-app CData driver for DBeaver free?**

Not after the trial. Each per-app CData driver has a 30-day free trial from DBeaver's connection form, and [annual single-developer licenses start at US$99](https://dbeaver.com/2026/11/02/dbeaver-partners-with-cdata-to-simplify-access-to-application-data/), depending on the driver. DBeaver Community Edition itself is free and open source. Connect AI has a free [Developer Edition](https://www.cdata.com/blog/connect-ai-developer-edition-python-sdk-cli).

**Do I need a paid edition of DBeaver?**

No. Everything in this guide works in the free DBeaver Community Edition, and DBeaver [says the per-app CData drivers are coming to DBeaver PRO in a later release](https://dbeaver.com/2026/11/02/dbeaver-partners-with-cdata-to-simplify-access-to-application-data/).

**Is the AI agent read-only?**

It is when you limit its tools. With the `?ops=` list in this guide, Connect AI's MCP server offers only the lookup tools and `queryData`, which runs `SELECT` queries only. Without that parameter, the server can also offer tools that insert and update records.
