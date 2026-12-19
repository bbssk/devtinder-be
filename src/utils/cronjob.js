
const cron = require("node-cron");
const { subDays, startOfDay, endOfDay } = require("date-fns");
const ConnectionRequest = require("../models/connectionRequest");
require("../models/user"); // makes sure the User model is registered for populate()
const sendEmail = require("./sendEmail");

// Find at visually https://crontab.guru/
// "0 8 * * *" = every day at 8:00 AM (server time)
cron.schedule("0 8 * * *", async () => {
    try {
        // yesterday 00:00:00.000 to 23:59:59.999, in server time
        const yesterday = subDays(new Date(), 1);
        const yesterdayStart = startOfDay(yesterday);
        const yesterdayEnd = endOfDay(yesterday);

        // requests that were sent yesterday and are still waiting for an answer
        const requests = await ConnectionRequest.find({
            status: "interested",
            createdAt: { $gte: yesterdayStart, $lte: yesterdayEnd },
        }).populate("toUserId", "firstName emailId");

        // a Set keeps every email only once, so a person who got several requests
        // still receives a single email
        const recipients = [...new Set(requests.map((request) => request.toUserId?.emailId).filter(Boolean))];

        console.log("cron: sending request emails to " + recipients.length + " people");

        for (const emailId of recipients) {
            // try/catch per email so one failure does not stop the others
            try {
                const subject = "You have new connection requests";
                const text = "You got new connection requests yesterday. Log in to DevTinder to review them.";
                const html = "<p>You got new connection requests yesterday. Log in to DevTinder to review them.</p>";

                // run(toAddress, fromAddress, subject, htmlBody, textBody)
                const res = await sendEmail.run(emailId, "bhargav@bbssk.in", subject, html, text);
                console.log("cron: email result for " + emailId, res);
            } catch (error) {
                console.error("cron: failed to email " + emailId + ": " + error.message);
            }
        }
    } catch (error) {
        console.error("cron: daily request email job failed: " + error.message);
    }
});
