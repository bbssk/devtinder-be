
const { SESClient } = require("@aws-sdk/client-ses");


//set aws region
const REGION= "us-east-1";

//create SES ervice obkect
const sesClient= new SESClient({
    region: REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY,
        secretAccessKey: process.env.AWS_SES_SECRET
    }
});

module.exports = { sesClient }