---
title: 'How to Add Machine Learning Predictions with SingleStore and MindsDB'
seoTitle: 'ML Predictions with SingleStore and MindsDB'
date: 2021-08-17
slug: 'how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb'
description: 'Connect SingleStore to MindsDB and run machine learning predictions on the tables you already have, in plain SQL, with no separate ML pipeline to build.'
categories: ['Web Dev']
writtenFor: 'SingleStore'
heroImage: '/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/thumb-0357ce88.webp'
heroAlt: 'A man pointing at diagrams on a blackboard'
contentNotice: 'MindsDB Studio and its Predictors > Train New screen are gone. MindsDB now trains models in SQL with CREATE MODEL, so follow the [MindsDB docs](https://docs.mindsdb.com/) for that part.'
tldr: 'I connect SingleStore to MindsDB to run machine learning predictions on health insurance data using just SQL. No separate ML pipeline needed - MindsDB trains the model directly on your existing tables.'
updatedDate: 2026-11-16
corrections:
  - date: 2026-11-16
    note: "The steps said to pick “smoker” as the column to predict. The model predicts BMI, so you pick “bmi” (the training screenshot has the wrong box ticked). And 46% is MindsDB's confidence score, not a confidence interval."
marginNotes:
  - type: 'update'
    at: 'If you do not already have Sequel Pro downloaded'
    text: "Sequel Pro's last release was 1.1.2 in April 2016, and its website is gone. Sequel Ace, a fork, is the maintained version."
    date: 'Nov 2026'
  - type: 'term'
    at: 'saved in an AI Table'
    text: "MindsDB's name for a trained model you query like a table: SELECT from it with the inputs in WHERE, and the prediction comes back as a column."
    term: 'AI Table'
heroVideo: '/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/archival-9d6b365c.mp4'
mastheadImage: '/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/archival-9d6b365c.webp'
---

Personally, I know this used to be massively complicated. It usually involved needing to write application code to connect a third-party machine learning system, and then connecting the output of the model back into your application. This is how I usually feel when setting up a new machine learning project. But now, with SingleStore and [MindsDB](https://mindsdb.com/), setting up a modern machine learning model has never been easier.

![Frustrated reaction GIF about complicated setup](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/king-of-queens-giphy.gif)

That’s because MindsDB allows us to automate model training while using the data directly stored in SingleStore.

By adding a predictive layer on top of our SingleStore database with the machine learning capabilities of MindsDB, we can make massive new insights into our existing data with minimal effort and cost. Traditionally, training datasets are painful and expensive. But if we can use our existing datasets, that saves tons of time for a developer.

Here's what we'll cover: integrating SingleStore with MindsDB, building predictions directly into your existing tables, and querying them using simple SQL. We'll set up a SingleStore account, create a cluster, import a dataset, and then connect our SingleStore data to MindsDB to ask predictive questions and get accurate answers from it.

![A user queries SingleStore with SQL. MindsDB connects to the same SingleStore cluster, trains on the data stored there, and generates AI Tables, so predictions come back through the same SQL queries.](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/ai-tables.svg)

## How to Set Up SingleStore

The first thing we are going to do is [set up a SingleStore account](https://www.singlestore.com/managed-service-trial/). If you have an existing account with SingleStore, click on the “Sign In” button in the top right of the page. If you do not have an existing account, you may sign up for free by clicking on the “Start Free” button on the top right.

> **Note**: If you encounter any issues or have any questions about integrating SingleStore with MindsDB, you can refer to the [SingleStore Docs](https://docs.singlestore.com/db/v7.3/en/introduction/singlestore-documentation.html) or [Community Forums](https://www.singlestore.com/forum/) for more information on setup or general help.

### How to create a SingleStore Cluster

Now that we have logged into our SingleStore account, we can create our cluster. In order to create a new cluster, click the “Create Cluster” Button on the top right of the page. You will then be asked to input information about your cluster, including a name and password.

![SingleStore Secure Database Cluster page with password setup and IP allow list configuration](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/img-2_secure-s2-database-cluster.webp)

> **Note**: Please save this password because you will need it to log in to the cluster as a user after it is deployed. This password will be important later on, since we will be using it to log into our SingleStore database from MindsDB.

Once you click “Create Cluster” on the bottom left, wait for your cluster setup to be completed. New clusters might take a minute, so feel free to grab a soda and come back.

![Waiting patiently GIF while cluster deploys](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/man-sipping-straw.gif)

Once you see the success message at the top of the screen, your cluster has been created, and we are ready to create our tables and import our test data.

### How to import a CSV dataset into SingleStore

For this demo, we are going to be using a demo dataset containing health insurance data. You can download this data from our GitHub:

[MindsDB health insurance example dataset on GitHub](https://github.com/mindsdb/mindsdb-examples/tree/master/others/health_insurance/dataset)

This dataset includes information including age, sex, BMI, children, smoker, region, and charges from a fictitious insurance company. We will be using this dataset to eventually connect this data stored in SingleStore to MindsDB and run predictions and queries, such as predicting the average BMI of a male smoker.

Head over to the [SQL Editor](https://docs.singlestore.com/cloud/getting-started-with-singlestoredb-cloud/) on the SingleStore portal. We will now create a new database and table where we are going to save our insurance data. Run this SQL script by copying this code into the editor and press “Run.” Check the logs to ensure that no errors occurred.

```sql
CREATE DATABASE IF NOT EXISTS health_insurance;
USE health_insurance;

CREATE TABLE IF NOT EXISTS insurance_train (
age INT,
sex TEXT,
bmi DECIMAL (5,3),
children INT,
smoker TEXT,
region TEXT,
charges DECIMAL (10,5)
);
```

> **Note**: If you receive an error, read the description to understand why you are seeing the error. Check to make sure you have selected the correct database and that you have inputted the correct code into the SQL Editor.

Once we have the database and tables set up on SingleStore, we will be ready to import our test data. To import our insurance dataset, we are going to be using [Sequel Pro](https://docs.singlestore.com/cloud/connect-to-singlestore/connect-with-sequel-pro/). If you do not already have Sequel Pro downloaded on your computer, you can download it [here](https://web.archive.org/web/20250611105433/https://www.sequelpro.com/).

> **Note**: To find more information on the other methods of importing data into SingleStore, check out [SingleStore Docs](https://docs.singlestore.com/db/v7.3/en/load-data.html).

Once you have downloaded and installed Sequel Pro locally, you will be prompted to enter the connection details for your SingleStore cluster. Remember that password I told you to write down when you set up your cluster? You’re going to need it now. However, if you forgot your username and password, you can go back to SingleStore and click on the name of your cluster.

![SingleStore Connect to Your Cluster dialog showing SQL IDE connection parameters for Sequel Pro](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/img-3_connect-to-cluster.webp)

Once you input the information in SequelPro, click Connect. Once you are connected, we can import the data. To do this, go to File → Import, and select your dataset. Once you have done this, you should be able to see your data in Sequel Pro. It’s a good idea to confirm that the data was loaded correctly. If you would like to check to ensure your data is imported properly, you can go back to your SQL Editor in SingleStore and type and run this command:

```sql
SELECT * FROM insurance_train;
```

## How to connect SingleStore with MindsDB

Now that we’ve got our insurance dataset imported into a SingleStore database, let’s connect our data to MindsDB in order to start making real-time predictions. To do this, we are going to create an account on MindsDB. Use this link and sign up to create an account:

[https://mindsdb.com/](https://mindsdb.com/)

Once you are signed in to MindsDB, it will take you through some features such as where to add datasets and where you can run predictions and queries. Using MindsDB, you can create predictive tables based on data that we have stored in SingleStore. For more about setting up a MindsDB account, refer to the [MindsDB Docs](https://docs.mindsdb.com/). You can also ask any questions about integrating with SingleStore on our [community forums](https://www.singlestore.com/forum/).

We are going to connect to our SingleStore dataset by selecting “Dataset” in the top right corner. Once again, you will be asked to input the connection details of your SingleStore database. Once again, use the cluster password you created in SingleStore as well as the other information found under your cluster.

![MindsDB connect to database and datasource integration dialogs for SingleStore](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/screenshot-2021-08-18-at-17-24-1.webp)

Your dataset is now successfully connected to MindsDB! Way to go!

![Celebratory high five GIF](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/scrubs-high-five.gif)

### How to use MindsDB to Run Predictive Analysis

Here’s the moment we’ve all been waiting for! We’re going to use our SingleStore data to make predictions about people based on the insurance data we imported into SingleStore. Using MindsDB, we can answer questions like, “What is the predicted BMI of a smoker?” “What’s the predicted age of a person with children in New York City?” and so much more. It makes me feel like I have mind-reading abilities.

![Mind-reading prediction GIF](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/psychic-woman.gif)

Let’s create a new prediction by clicking on “Predictors” on the left and clicking “Train New” on the bottom right. For this example, we will try to predict BMI based on whether a person is a smoker. Select our SingleStore database as the data source, give it a name, I used “BMI Predictor,” and select “bmi” as the column to be predicted.

![MindsDB train new predictor dialog selecting smoker column for BMI prediction](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/img-train-new-predictor.webp)

Once the predictor has finished running, the data will be saved in an AI Table on SingleStore, where we will be able to make queries and insights from the MindsDB prediction. Now, let’s create a new query from our new AI Table by clicking on “Query” on the left and then selecting “New Query” on the bottom right. You can then select “smoker” and “yes” from the dropdown.

![MindsDB new query modal using BMI Predictor with smoker and children inputs](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/img_new-query-modal.webp)

Once you have done that, press “Run Query”. Your query results will show up on the screen. You will be able to see your prediction as well as prediction confidence, which normally depends on the length of your dataset. You can see here that the predicted BMI of a smoker is 25.12 with 46% confidence based on our dataset.

![MindsDB prediction result showing BMI of 25.12 with 46% confidence](/images/blog/how-to-add-machine-learning-predictions-with-singlestore-and-mindsdb/img_predicted-bmi.webp)

## Next steps

I would encourage you to play with your other datasets and see if you can pull some interesting insights from your data.

If you want to play around with machine learning on your data, the best way is to spin up a database cluster on SingleStore and try it out for yourself! You can sign up for FREE here:

[Sign up for a free SingleStore trial](https://www.singlestore.com/managed-service-trial/)

Personally, I would also recommend that you check out the SingleStore Developers site. There are tons of great developer projects and demos for many languages, frameworks, and integrations.

The [SingleStore Training](https://www.singlestore.com/training/) page includes more self-paced courses like Schema Design, Data Ingestion, Optimizing Queries, and more.

If you run into any issues or get stuck, make sure to connect with the [SingleStore community](https://www.singlestore.com/forum/) and get all of your questions answered, or check out more cool developer content on our [SingleStore Developer](https://developers.singlestore.com/) page. The community forums are the best place to get your SingleStore questions answered.
