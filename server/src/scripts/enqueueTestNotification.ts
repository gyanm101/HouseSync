
import { notificationQueue }
    from '../jobs/notificationQueue.js';

async function main() {
    try {
        const job = await notificationQueue.add(
            'chore-assigned',
            {
                choreId: 42,
                recipientId: 7
            }
        );

        console.log(`Queued job ${job.id}`);
    } finally {
        await notificationQueue.close();
    }
}

main().catch(console.error);
