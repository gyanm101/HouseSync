
import { Queue } from 'bullmq';

export type ChoreAssignedJobData = {
    eventId: string;
    choreId: number;
    recipientId: number;
};

export const notificationQueue =
    new Queue<ChoreAssignedJobData>(
        'household-notifications',
        {
            connection: {
                host: '127.0.0.1',
                port: 6379
            },

            defaultJobOptions: {
                attempts: 3,

                backoff: {
                    type: 'exponential',
                    delay: 2000
                },

                removeOnComplete: {
                    age: 3600,
                    count: 1000
                }
            }
        }
    );
