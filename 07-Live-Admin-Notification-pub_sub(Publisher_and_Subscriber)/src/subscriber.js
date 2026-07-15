import Redis from 'ioredis';

//subscriber instead of redis varibale name
const subscriber = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

subscriber.subscribe("notifications", (err)=>{
    if(err){
        console.error("Failed to subscribe: %s", err.message);
    }

    console.log("Subscribed to notifications channel");
})


subscriber.on("message", (channel, message)=>{
     const notification = JSON.parse(message);
    console.log("Recieved on ", channel, ": ", notification);

    console.log("\n========= New Notification =========");
    console.log("Channel :", channel);
    console.log("Title   :", notification.title);
    console.log("Message :", notification.message);
    console.log("Time    :", notification.createdAt);
    console.log("====================================\n");
});