

const cron=require("node-cron");


// Find at visually https://crontab.guru/
cron.schedule("* * * * * *",()=>{
    console.log("hello world" + new Date())
})