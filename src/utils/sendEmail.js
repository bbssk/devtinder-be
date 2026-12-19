// Based on the AWS SDK for JavaScript v3 "Send an email with Amazon SES" example,
// converted from ES modules (import) to CommonJS (require).
const { SendEmailCommand } = require("@aws-sdk/client-ses");
const { sesClient } = require("./sesClient");

const createSendEmailCommand = (toAddress, fromAddress, subject, htmlBody, textBody) => {
  return new SendEmailCommand({
    Destination: {
      /* required */
      CcAddresses: [
        /* more items */
      ],
      ToAddresses: [
        toAddress,
        /* more To-email addresses */
      ],
    },
    Message: {
      /* required */
      Body: {
        /* required */
        Html: {
          Charset: "UTF-8",
          Data: htmlBody,
        },
        Text: {
          Charset: "UTF-8",
          Data: textBody,
        },
      },
      Subject: {
        Charset: "UTF-8",
        Data: subject,
      },
    },
    // fromAddress must be a verified identity in Amazon SES
    Source: fromAddress,
    ReplyToAddresses: [
      /* more items */
    ],
  });
};

// Example: run("to@example.com", "from@example.com", "Subject", "<h1>Hello</h1>", "Hello")
const run = async (toAddress, fromAddress, subject, htmlBody, textBody) => {
  const sendEmailCommand = createSendEmailCommand(
    "bbsskrishna@gmail.com",
    "bhargav@bbssk.in",
    subject,
    htmlBody,
    textBody
  );

  try {
    return await sesClient.send(sendEmailCommand);
  } catch (caught) {
    if (caught instanceof Error && caught.name === "MessageRejected") {
      /** @type { import('@aws-sdk/client-ses').MessageRejected} */
      const messageRejectedError = caught;
      return messageRejectedError;
    }
    throw caught;
  }
};

module.exports = { run };
