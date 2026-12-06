
import 'dotenv/config';
import { Worker } from 'bullmq';
import IORedis from 'ioredis';

import type { ChoreAssignedJobData }
    from '../jobs/notificationQueue.js';

const connection = new IORedis(
    process.env.REDIS_URL ||
    'redis://127.0.0.1:6379',
    {
        maxRetriesPerRequest: null
    }
);

const worker = new Worker<ChoreAssignedJobData>(
    'household-notifications',

    async (job) => {
        if (job.name !== 'chore-assigned') {
            throw new Error('Unknown job type');
        }

        console.log(
            `Processing chore ${job.data.choreId}`
        );

        console.log(
            `Notifying user ${job.data.recipientId}`
        );

        return { processed: true };
    },

    { connection }
);

worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed`);
});

worker.on('failed', (job, error) => {
    console.error(
        `Job ${job?.id} failed:`,
        error.message
    );
});

worker.on('error', console.error);
