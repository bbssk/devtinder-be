
# Deployment
- singup on aws
- launch instance
- create key value pair
- modify permsissions using chmod 400 <secret>.pem
- connect using ssh -i "devTinder-secret.pem" ubuntu@ec2-16-176-145-197.ap-southeast-2.compute.amazonaws.com
- Install node version
- git clone apps
- cd <BackendAPP> and do npm i and npm run build
- do sudo apt update to update dependencies
- do sudo apt install nginx
- do sudo systemctl start nginx and sudo systemctl enable nginx
- copy code from dist(build files) to /var/www/html using scp -r dist/* /var/www/html if permission denies add sudo at start (-r means recursively)
- enable port 80 of your instance and test with http from public IP addrress

# sending emails thorugh SES
- create IAM user
- give access to amazon ses full access
- amazon ses: create an identity
- verify your doman name
- verify an email address
- instal aws sdk v3(in tutorial)
- setup sesclinet
- access credentials should be created in IAM under securitycredentials tab
- aa crdentila sto env file
- wrte code for sescinet
- wrote code  for sending email
- make email dynamci please

# Cron jobs (node-cron)
```
# ┌────────────── second (optional)
# │ ┌──────────── minute
# │ │ ┌────────── hour
# │ │ │ ┌──────── day of month
# │ │ │ │ ┌────── month
# │ │ │ │ │ ┌──── day of week
# │ │ │ │ │ │
# * * * * * *
```

```diff
- IMPORTANT (performance): the cron job sends emails one by one in a loop (src/utils/cronjob.js).
- With many users this is slow, and one slow run can still be going when the next one starts.
- For better performance we may need a queue (bee-queue or bull, both use Redis) or bulk email sending:
-   - Queue (bee-queue / bull): the cron only adds one job per email to the queue, separate workers send
-     them in the background with retries and a rate limit (SES has a sending rate limit per second)
-     bee-queue is simple and lightweight, bull has more features (delayed jobs, priorities, repeat jobs)
-   - SES bulk sending: send many emails in one API call (SES v2 SendBulkEmail) instead of one call per user
```

# webhooks
- setup razorpAY WEBHOOK ON YOUR LIVE API
- live test for event webhhoo cant be done and only be called through groq api testing

# real time chatuisng websocket
- using library socket.io

# BUG: SOCKET "sendMessage" HAS NO AUTHENTICATION
# BUG: LOGGED IN USER IS NOT THE userId SENT BY THE CLIENT

```diff
- BUG 1: socket.on("sendMessage") did NOT check that the user is authenticated (logged in).
-   anyone could connect to the socket without the login cookie / token and send messages.
- BUG 2: the logged in user was NOT used, the userId (and names) sent by the client were trusted.
-   a client could send any userId and send messages as another user.
- ALSO: messages must only be allowed between CONNECTIONS (accepted connection requests).
-
- fix (src/utils/socket.js):
-   - io.use(...) reads the token cookie, verifies the jwt and sets socket.user (same job as userAuth)
-   - joinChat / sendMessage use socket.user (id, firstName, lastName), not what the client sends
-   - areUsersConnected(...) checks an "accepted" connection request before join / send
```

