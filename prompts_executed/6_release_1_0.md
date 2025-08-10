# Production deployment - In Progress
## General
1. create new folder called aws_cdk
2. Generate cdk code to deploy cloudfront, elastic beanstalk with 1 nodes with lowest cost
3. Configure Auto Scaling group to start with 1 node and scale to 2 nodes when total cpu usage goes beyond 90% for 5 seconds
4. Configure cloudfront to forward request elastic load balancer
5. ensure certificate used in cloudfront is having domain name budget.penchalaiah.com
6. Use low-cost Aurora based postgresql DB.
7. Ensure sufficient cdk script to initialize SQL DB using server

## Start Aurora base Postgresql DB
1. Start Aurora based Postgresql DB should use lowest cost database instance with database name budget_tracker.
2. Ensure any future CDK deployment will not delete the database, only manual deletion is allowed.
3. stores credentials to the Postgres DB as file in s3 bucket `budget-tracker-kjrweo` with name `.env.production`
    a. it should have following environment variables
        i. DATABASE_URL=
        ii. DB_USER=
        iii. DB_PASSWORD=Penchalaia
        iv. DB_HOST=
        v. DB_PORT=5432
        vi. DB_NAME=budget_tracker
        vii. JWT_SECRET=<random 50 character string>
        viii. JWT_EXPIRES_IN=10
        ix. NODE_ENV=production
        x. PORT=8011

## Node Initialize
1. Pull code from https://github.com/Penchalaiah-dev/budget_tracker public repository
2. For front-end, build the website and start a static node js server at 8010
3. copy .env file available in s3 bucket - budget-tracker-kjrweo with prefix `.env.production`
4. Initialize the database.
5. Start back-end servers using `.env.production` file at 8011


## Load Balancer
1. If request contain /api/* then forward the request to back-end server, else forward request to static website.