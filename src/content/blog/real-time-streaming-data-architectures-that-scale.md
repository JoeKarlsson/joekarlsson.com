---
# Joe wrote this for Tinybird, where it runs under the Tinybird Team byline. It's Joe's post; never flag or remove it (Joe, 2026-12-09)
title: 'Real-time streaming data architectures that scale'
seoTitle: 'Real-Time Streaming Data Architectures'
date: 2023-07-21
slug: 'real-time-streaming-data-architectures-that-scale'
description: 'The parts of a real-time streaming data architecture, why they get hard to scale, four ways to scale them, and five reference architectures to start from.'
categories: ['Web Dev']
writtenFor: 'Tinybird'
canonicalUrl: 'https://www.tinybird.co/blog/real-time-streaming-data-architectures-that-scale'
contentNotice: 'I wrote this for the [Tinybird blog](https://www.tinybird.co/blog/real-time-streaming-data-architectures-that-scale), where it runs under the Tinybird byline. The diagrams are redrawn from the originals there.'
tldr: 'Real-time data comes down to three things: freshness, low latency and high concurrency. A streaming architecture that delivers them has six parts (sources, an event streaming platform, stream processing, a real-time database, APIs and consumers), and data volume, velocity and variety make every one of them hard to scale. I cover the four ways to scale them and five reference architectures that all build on the same base.'
heroImage: '/images/blog/real-time-streaming-data-architectures-that-scale/thumb-88f97dcf.webp'
heroAlt: 'Freight cars spread across the many tracks of a railroad classification yard'
mastheadImage: '/images/blog/real-time-streaming-data-architectures-that-scale/masthead-4c68dfbf.webp'
---

Real-time, streaming data has taken center stage in data analytics and data processing. Corporate data keeps growing exponentially, and data teams now face the challenge big data always promised: how do you handle and analyze petabytes of data (or more) as fast as possible, in milliseconds?

That question led to real-time streaming data architectures built to scale and meet the demands of the most forward-thinking data companies and the use cases that set them apart.

In this post, I lay out some guidelines for building real-time data architectures that scale, walk through their components, and offer some reference architectures to help guide your [real-time data strategy](https://www.tinybird.co/blog/16-questions-real-time-data-strategy).

> In this post, I lay out guidelines for building real-time data architectures, including 5 archetypes you can use to guide your real-time data strategy.

## Understanding Real-Time Data

Before getting into real-time streaming data architectures, let's stop and pin down what real-time data actually is. Real-time data is the continuous, simultaneous processing of data as it's generated.

Batch processing collects data and processes it in intervals. Real-time streaming data gets processed as soon as it arrives, so you can get insights and act on them right away.

_Related:_ [_The definition of real-time data_](https://www.tinybird.co/blog/definition-of-real-time-data)_._

### Definition of Real-Time Data

Real-time data gives you up-to-the-second information in a continuous, uninterrupted flow. That constant stream lets organizations make informed decisions in real time and respond faster.

![A chart of data's value over time: value is highest right after the data is created and drops off as it ages. Real-time analytics uses the data in that first window, before its value falls.](/images/blog/real-time-streaming-data-architectures-that-scale/value-over-time.webp)

Put simply, data is most valuable right after it's generated.

Now, there are some obvious caveats. There's no hard and fast rule for what "real-time" means. One person's real-time streaming data is another person's micro-batch. Rather than deal in absolutes, let's focus on the pillars of real-time data: freshness, latency, and concurrency.

In practice, real-time data follows three patterns:

1. **Freshness.** It's available for use as soon as it's generated. This is typically measured in milliseconds.
2. **Low-latency.** Requests for real-time data get served as soon as they're made. This is also measured in milliseconds. Queries on data warehouse job pools have non-deterministic latency; real-time data queries should run on dedicated distributed infrastructure and return in milliseconds. That should hold even when the queries do complex filtering, aggregation, or joins.
3. **High-concurrency.** Unlike business intelligence data, real-time data is often accessed by many concurrent users in user-facing applications. Instead of a few analysts or business users, it's hit by many concurrent requests, often from external users. That could be thousands or even millions of concurrent users.

> There's no quantitative threshold for data to be "real-time", but real-time data architectures always prioritize data freshness, low-latency, and high-concurrency access.

Picture a financial institution monitoring stock market data. With real-time data, market makers can analyze market trends as they happen, make timely (or even automated) investment decisions, and capitalize on opportunities before their competitors. You only get that immediacy and accuracy through [real-time analytics](https://www.tinybird.co/blog/real-time-analytics-a-definitive-guide).

## Key Components of Real-time Data Architectures

Real-time data architectures have several key components that work together to move and process data. They include data sources, streaming data platforms, stream processors, [real-time analytics](https://www.tinybird.co/blog/real-time-analytics-a-definitive-guide) platforms, APIs, and downstream data consumers like user-facing apps and business intelligence.

### Data Sources

As the name says, data sources are where the data in a real-time architecture comes from. They can be anything that generates data and sends it off to be processed in real time: sensors, applications, websites, or machines.

In an Internet of Things (IoT) application, for example, the data sources might be a network of sensors deployed across a smart city. Those sensors collect temperature, air quality, traffic patterns and more. The data then goes to an event streaming platform or message queue so downstream consumers can use it in real time.

Data producers also include applications that generate real-time data, such as social media platforms, e-commerce sites, or financial systems. These applications produce a continuous stream of new data that needs to be processed and analyzed in real time to get anything useful out of it.

> Streaming data is the heart of any real-time architecture, but data from data lakes, data warehouses, or databases can also be used to enrich or hydrate real-time data streams.

By design, data sources in real-time architectures usually don't include application databases, cloud storage systems, or data warehouses. In most cases, once data lands in those systems it has already lost its freshness, which disqualifies it from a true real-time system. Instead of using batch ETLs or [change data capture](/blog/modern-data-management-with-real-time-change-data-capture/) to pull data out of those systems, real-time data architectures prefer pure [event-driven architectures](https://tinybird.co/blog/event-driven-architecture-best-practices-for-databases-and-files) that put event streams onto message queues as soon as the data is generated.

That said, data in static sources like data warehouses or data lakes can still enrich event streams in a real-time architecture. Say an e-commerce site wants to give online shoppers [personalized recommendations](https://www.tinybird.co/blog/real-time-personalization). It could analyze the streaming events shoppers generate during a session, enrich them with product dimensions or historical cohort analysis stored in a data warehouse, and end up with a strong [real-time recommendation system](/blog/what-it-takes-to-build-a-real-time-recommendation-system/).

Data sources matter to the whole architecture: the quality and reliability of the data they generate directly affect how accurate and useful everything downstream is.

### Event Streaming Platforms

Event streaming platforms are a cornerstone of real-time data architectures. They provide the infrastructure for [real-time data ingestion](https://www.tinybird.co/blog/real-time-data-ingestion) and transport of streaming data. They connect data sources to downstream consumers, keep things highly available, and sometimes offer limited stream processing that lets data engineers transform data streams in flight.

The most popular event streaming platform is Apache Kafka. Kafka is a fault-tolerant, open source distributed streaming platform that gives you one high-throughput, low-latency platform for real-time data feeds. It ingests data from multiple sources, processes it in real time, and hands it to whatever applications or systems consume it.

> Event streaming platforms like Apache Kafka are an integral part of any real-time streaming data architecture, reliably delivering event streams to real-time databases, stream processing engines, and other downstream consumers.

Besides Kafka, there are other streaming data platforms on the market, such as Confluent Cloud, Redpanda, Google Pub/Sub, and Amazon Kinesis. Each offers its own mix of features to meet different organizations' streaming needs.

### Streaming Processing Engines and Streaming Analytics

Stream processing engines are often paired with event streaming platforms to transform data in flight. Compared with [real-time analytics](https://www.tinybird.co/blog/real-time-analytics-a-definitive-guide) platforms, stream processing and streaming analytics tools generally process data over bounded time windows for near-real-time analysis and transformation, rather than storing long-term historical data in a [real-time database](/blog/real-time-databases-what-developers-need-to-know/).

A popular choice here is Apache Flink, an open source stateful stream processing engine. As with Kafka, Flink has plenty of managed service offshoots, like Decodable and Immerok (now part of Confluent).

> Stream processing engines may or may not be a part of a real-time data architecture, depending on the capabilities of the database.

Besides Flink, there's Apache Spark Structured Streaming, which is useful for big data processing in real time. Kafka Streams is another Kafka add-on for stream processing over streaming data pipelines. Cloud vendors like AWS or GCS also offer tools like Amazon Kinesis and Google Cloud Dataflow for stream processing workloads in their own clouds, which can save money if you're all in on one cloud.

### Real-time Databases

[Real-time databases](/blog/real-time-databases-what-developers-need-to-know/) bring a special class of capabilities to a streaming data architecture. In effect, they act like a data warehouse such as Snowflake, but they're optimized for real-time data processing instead of batch processing.

These databases are very good at storing time series data, which makes them a natural fit for real-time systems generating timestamped events. Unlike stream processing engines, they can keep long histories of raw or aggregated data to use in real-time analysis.

> Real-time databases like ClickHouse®, Pinot, and Druid are optimized for high-frequency ingestion and low-latency analytics over streaming time series data.

Open source examples include ClickHouse®, Apache Pinot, and Apache Druid.

### Real-time APIs

APIs are a relative newcomer to the event streaming landscape. They're an increasingly popular way to expose real-time data pipelines to downstream consumers who build user-facing applications and [real-time dashboards](/blog/a-step-by-step-guide-to-build-a-real-time-dashboard/).

APIs are where streaming data splits from the "Modern Data Stack": data engineers are putting more of their effort into enabling product features than into business intelligence.

As the focus shifts to data-intensive applications that depend on real-time data, data teams want to build APIs that backend (and even frontend) developers can use for user-facing features. APIs can serve real-time analytics in many data formats, such as JSON, CSV, Parquet, and more.

> As engineering teams shift their focus to building revenue-generating use cases, they rely on real-time data architectures that can expose their data pipelines to user-facing applications.

APIs are one specific implementation of a real-time publication layer, for when the downstream consumer is an application. More generally, they stand for a real-time analytics publication layer that exposes streaming transformations to downstream consumers.

### Downstream Data Consumers

Data consumers are the end users or applications that consume and act on real-time streaming data. They include business intelligence tools, [real-time data visualizations](https://www.tinybird.co/blog/real-time-data-visualization), machine learning models, user-facing applications, and even real-time operations and automation systems.

A business intelligence tool, for instance, can consume real-time streaming data from a [real-time data platform](https://www.tinybird.co/blog/real-time-data-platforms) and generate [visualizations and reports](https://www.tinybird.co/blog/real-time-data-visualization) that show key performance indicators (KPIs) in real time.

Machine learning models can also consume real-time streaming data to make predictions and [recommendations in real time](/blog/what-it-takes-to-build-a-real-time-recommendation-system/). A [real-time fraud detection system](/blog/how-to-build-a-real-time-fraud-detection-system/), for example, can continuously analyze streaming transaction data to spot likely fraud and trigger alerts or block it.

Finally, downstream consumers may call streaming data APIs to power real-time features in user-facing applications.

Data consumers are the last stop in getting value out of real-time streaming data. They use what the continuous stream tells them to improve the business metrics that matter, like customer experience, user retention, revenue, average order value, and more.

## Scaling Challenges in Real-Time Streaming Data Architectures

Real-time data architectures can give a huge lift to the teams that master them, but they're often tough to scale and maintain. In particular, data engineers struggle with data volume, data velocity, and data variety as they scale real-time data pipelines.

### Data Volume

The obvious hard part of building real-time streaming data architectures is dealing with big data. And I mean _big_ data. The power of real-time architectures is that they merge historical data sets with real-time event streams, so a real-time system should keep as much data as possible while using strategies like rollups to keep data growth in check.

### Data Velocity

By nature, streaming data moves fast. Handling big data in real time takes an architecture that can process and analyze incoming data without bottlenecks or delays. Data velocity and data volume go hand in hand: the faster streams are produced, the more data you have to store.

Streaming platforms like Apache Kafka solve many of the data velocity problems. But scaling and maintaining Apache Kafka is no cakewalk.

> Streaming data platforms like Kafka largely solve many of the challenges related to data volume and velocity, but scaling and maintaining a large Kafka cluster is no cakewalk.

### Data Variety

On top of volume and velocity, data variety makes real-time data hard to scale. Streaming data often comes from upstream applications or services built by developers who may not care much about downstream data quality. Streaming data can be structured, semi-structured, or unstructured, and it can have all kinds of quality issues.

Take a social media platform that emits real-time user interactions. A downstream analytics platform has to process structured data like user profiles, semi-structured data like comments and likes, and unstructured data like images and videos. To handle all those formats, the architecture has to be flexible.

For example, application developers might pick MongoDB for its ability to handle large volumes of unstructured data, but the same qualities that make it good for developers can make it hard for data engineers to build reliable real-time data pipelines on source data from MongoDB.

## Strategies for Scaling Real-Time Streaming Data Architectures

To handle growing data volume, velocity, and variety in real-time streaming data architectures, engineers can lean on these broad strategies.

### Scaling Out

Scaling out spreads data processing across multiple nodes or servers. This horizontal approach lets organizations handle bigger data volumes and higher data velocity by adding more processing power. Partitioning the data and load across nodes gets you better performance and keeps up with the growing demands of real-time data processing.

### Scaling Up

Scaling up, on the other hand, increases the processing power of individual nodes or servers. This vertical approach lets organizations handle bigger data volumes and higher data velocity by upgrading their hardware or infrastructure: more CPU cores, memory, or storage on each node, for heavier data processing. Real-time data architectures often focus on optimizing real-time processing, trying to push as much compute as possible through a single core.

### Partitioning

Partitioning splits the data into smaller, more manageable subsets, or partitions, stored on distributed machines. That allows parallel processing of the data, which improves overall performance and scalability. Partitioning on things like key values or data ranges lets organizations optimize how they process real-time streaming data and use their resources efficiently.

### Serverless Compute

Whatever the tactic, scaling streaming data architectures is hard, especially if you're set on hosting your own storage and compute (or even managing cloud infrastructure). All of it takes dedicated resources that cost time and money.

> Data and engineering teams that want to move quickly may turn to managed [real-time data platforms](https://www.tinybird.co/blog/real-time-data-platforms) with serverless compute models. These systems can speed up deployments and eliminate infrastructure headaches.

Recently, some data and engineering teams have started using serverless architectures that scale elastically with usage. Serverless can be a big help if you want to get to market quickly, since it takes infrastructure off your plate.

## Real-time data architectures for reference

So how do you actually approach real-time streaming data architectures? Below is a set of reference architectures for real-time data, each building on a basic archetype.

They're generic on purpose, but these real-time data architecture diagrams can help guide your [real-time data strategy](https://www.tinybird.co/blog/16-questions-real-time-data-strategy) as you work out which tools and infrastructure you'll need.

There are many different permutations of real-time architectures. Yours will depend on your specific real-time use cases and what your downstream data consumers need.

> Here are 5 real-time data streaming architectures that build upon a common archetype.

### The Base Real-time Streaming Data Architecture

In its most basic form, a real-time data architecture stores very fresh events data, captured through an event streaming platform, and makes it available to downstream consumers, whether they have real-time needs or not.

So the base architecture uses the standard event streaming platform or event bus to stream events data into two places: a transactional database, which may power general functionality for user-facing applications; and a [real-time database](/blog/real-time-databases-what-developers-need-to-know/) to power [real-time analytics](https://www.tinybird.co/blog/real-time-analytics-a-definitive-guide), which syncs with a long-term data warehouse that stores large datasets for business intelligence.

Each architecture after this one builds on this real-time archetype.

![A basic real-time data streaming architecture: events flow into an event bus, which feeds both a real-time database and a transactional database, and the real-time database syncs with a data warehouse.](/images/blog/real-time-streaming-data-architectures-that-scale/base-architecture.svg)

The basic real-time streaming data architecture, where a real-time database and a transactional database process data in parallel while a data warehouse (or data lake) stores it long term.

### The User-Facing Analytics Application Architecture

One especially common use case for real-time data is [user-facing analytics](https://www.tinybird.co/blog/user-facing-analytics). Here, software developers want to add [real-time data analytics](https://www.tinybird.co/blog/real-time-analytics-a-definitive-guide) to revenue-generating products as a value-added feature.

The most common approach is a REST API over both the real-time database and the transactional database. The transactional database keeps handling traditional OLTP workloads such as user metadata and auth management, while the real-time database handles the OLAP workloads behind the user-facing analytics. The backend API talks to both, so customers get one smooth experience.

![A real-time data streaming architecture for user-facing analytics: users call a REST API that reads from both the real-time database and the transactional database, while an event bus feeds both databases and the real-time database syncs with a data warehouse.](/images/blog/real-time-streaming-data-architectures-that-scale/user-facing-analytics.svg)

For user-facing analytics, the app's REST API talks to both the real-time database (for real-time analytics) and the transactional database (for auth and user management).

### The Real-time Machine Learning Architecture

In many cases, real-time data is used to calculate features or vector embeddings for machine learning models. In this architecture, the real-time database serves as an [online feature store](https://www.tinybird.co/blog/using-tinybird-as-a-serverless-online-feature-store), calculating features on the fly for model inference.

In parallel, a data warehouse (or data lake) handles long-term data storage for continuous machine learning model training.

This architecture supports common real-time data use cases like [real-time personalization](https://www.tinybird.co/blog/real-time-personalization) or [real-time recommendation engines](/blog/what-it-takes-to-build-a-real-time-recommendation-system/).

![A real-time data streaming architecture for online machine learning, where the real-time database serves features to a model for inference and the data warehouse feeds model training.](/images/blog/real-time-streaming-data-architectures-that-scale/machine-learning.svg)

Real-time databases can work as feature stores, so machine learning models can make inferences in real time.

### The Real-Time Operational Intelligence Architecture

Businesses usually turn to data analytics for business intelligence using batch data processing. You can do the same with a real-time data architecture.

In this architecture, operations get automated through APIs that talk to the real-time database. The real-time database stores and models the critical metrics that decide what actions to take in user-facing or internal applications.

In parallel, business intelligence tools keep running long-running, higher-latency queries over the data warehouse.

One example of this approach is [real-time fraud detection](/blog/how-to-build-a-real-time-fraud-detection-system/), where transactional data streams are modeled in the real-time database and feed automation (or ML models, see above) that flags likely fraudulent transactions and stops them before they go through.

![A real-time data streaming architecture for operational intelligence and automation, running alongside a batch path from the data warehouse to business intelligence.](/images/blog/real-time-streaming-data-architectures-that-scale/operational-intelligence.svg)

Real-time architectures can run in parallel to batch architectures. Real-time analytics can drive operational intelligence and automation while batch analytics feeds business intelligence reports and dashboards.

All of these architectures share the same elements, arranged differently and connected to different external tools and applications depending on the use case.

Whatever the approach, real-time data architectures include streaming events, an event bus, a real-time database, and some kind of API layer so external and downstream consumers can work with the database.

## The rise of real-time data platforms in streaming architectures

Technical handoffs and network latency work against real-time streaming architectures. As real-time tools get split up across distributed systems, the added latency can hurt the performance and value of real-time applications.

That's why integrated [real-time data platforms](https://www.tinybird.co/blog/real-time-data-platforms) showed up. Real-time data platforms combine several components of the real-time streaming data architecture into a single tool.

![A real-time data streaming architecture built around one real-time data platform: events go into it directly and through an event bus, which also feeds a transactional database, and the platform serves user-facing applications, machine-learning models and operational automation and sends data on to a data warehouse.](/images/blog/real-time-streaming-data-architectures-that-scale/real-time-data-platform.svg)

Real-time data platforms simplify real-time streaming architectures by consolidating the core components (data connectors, real-time databases, and API layers) into a single system.

Most commonly, real-time data platforms cut down the technical handoffs between the real-time database and the downstream application. For example, [Tinybird](https://www.tinybird.co/) is a [real-time data platform](https://www.tinybird.co/product/managed-clickhouse) that abstracts the API layer, optimizing performance and minimizing "glue code" by instantly publishing SQL models as high-concurrency, low-latency APIs.

Real-time data platforms also often come with native, optimized integrations for both streaming and batch sources. Some even include streaming functions. Tinybird's [Events API](https://www.tinybird.co/docs/forward/get-data-in/events-api), for example, works as an HTTP streaming endpoint that can replace more complex streaming data tools like Kafka.

## Building a real-time streaming data architecture

Want to build a real-time data streaming architecture, but confused by all the tools, concepts, frameworks, and infrastructure?

Your best bet is to start with a tightly coupled [real-time data platform](https://www.tinybird.co/blog/real-time-data-platforms) like [Tinybird](https://www.tinybird.co/). Tinybird makes it simple to unify streaming and batch data sources, build real-time data pipelines with SQL, and publish your queries as low-latency APIs that downstream consumers can use to build revenue-generating products and features.

> Tinybird is a [real-time data platform](https://www.tinybird.co/product/managed-clickhouse) that simplifies and accelerates adoption of real-time streaming data architectures.

To learn more about Tinybird, check out the [documentation](https://www.tinybird.co/docs/forward/quickstarts), [sign up for free](https://cloud.tinybird.co/signup), or [get in touch](https://www.tinybird.co/contact-us) with their team. Or, if you want general guidance on building real-time data architectures, join the [Tinybird Slack community](https://www.tinybird.co/docs/community), a growing, active group of real-time data engineers and data-savvy developers who can help guide your real-time data strategy.
