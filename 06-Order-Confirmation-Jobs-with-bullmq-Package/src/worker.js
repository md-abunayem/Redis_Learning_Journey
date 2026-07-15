import { Worker } from "bullmq";
import { emailQueue, connection } from "./queue.js";

const emailWorker = new Worker(
  "emails",
  async (job) => {
    console.log(
      `Processing job ${job.id} with data:${job.data} and job name: ${job.name}`,
    );
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log(
      `Email job completed for job ${job.id} with data:${job.data} and job name: ${job.name}`,
    );
  },
  {
    connection,
  },
);

//job completed
emailWorker.on("completed", (job) => {
  console.log(`Email job completed for job ${job.id}`);
});

//job failed
emailWorker.on("failed", (job, err) => {
  console.log(`Email job failed for job ${job.id} with error: ${err.message}`);
});
