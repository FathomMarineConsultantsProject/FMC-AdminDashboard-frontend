/** A serialized mutation queue with explicit replay of idempotent ordinary progress saves only. */
export function createSaveQueue() {
    let tail: Promise<void> = Promise.resolve();
    const failed: Array<() => Promise<unknown>> = [];
    let pending = 0;
    let retrying = false;
    function enqueue<T>(operation: () => Promise<T>, retainOnFailure = false): Promise<T> {
        pending++;
        const result = tail.then(async () => {
            try {
                if (failed.length) {
                    // Do not let later writes overtake an unconfirmed progress save.
                    if (retainOnFailure) failed.push(operation);
                    throw new Error('Unsaved progress must be retried first.');
                }
                try { return await operation(); }
                catch (error) { if (retainOnFailure) failed.push(operation); throw error; }
            } finally { pending--; }
        });
        tail = result.then(() => undefined, () => undefined);
        return result;
    }
    async function flush(): Promise<void> {
        await tail;
        if (failed.length) throw new Error('Some progress has not been saved.');
    }
    function retryFailed(): Promise<void> {
        if (retrying) return tail.then(() => { if (failed.length) throw new Error('Some progress has not been saved.'); });
        retrying = true;
        const result = tail.then(async () => {
            try { while (failed.length) { await failed[0](); failed.shift(); } }
            finally { retrying = false; }
        });
        tail = result.then(() => undefined, () => undefined);
        return result;
    }
    return { enqueue, flush, retryFailed, get pendingCount() { return pending; }, get failedCount() { return failed.length; }, get hasUnsavedProgress() { return pending > 0 || failed.length > 0; } };
}
export type SaveQueue = ReturnType<typeof createSaveQueue>;
const queues = new WeakMap<object, SaveQueue>();
export function getRuntimeSaveQueue(runtime: object): SaveQueue {
    let queue = queues.get(runtime);
    if (!queue) { queue = createSaveQueue(); queues.set(runtime,queue); }
    return queue;
}
