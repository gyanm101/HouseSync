import 'dotenv/config';
import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import pool from '../db/pool.js';

import type { ChoreAssignedJobData }
    from '../jobs/notificationQueue.js';

const connection = new Redis(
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

        const {
            eventId,
            choreId,
            recipientId
        } = job.data;

        if (!eventId) {
            throw new Error('Missing event ID');
        }

        const result = await pool.query(
            `
        INSERT INTO notifications (
            event_id,
            recipient_id,
            chore_id,
            notification_type,
            message
        )
        SELECT
            $1::uuid,
            $2::integer,
            chores.id,
            'chore_assigned',
            'You were assigned a new chore'
        FROM chores
        WHERE chores.id = $3::integer
          AND chores.assigned_to = $2::integer
        ON CONFLICT (event_id)
        DO NOTHING
        RETURNING id
        `,
            [
                eventId,
                recipientId,
                choreId
            ]
        );

        if (result.rowCount === 0) {
            console.log(
                `Notification skipped for event ${eventId}`
            );
        } else {
            console.log(
                `Notification ${result.rows[0].id} created`
            );
        }

        return {
            notificationCreated: result.rowCount === 1
        };
    },

    {connection}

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
