type Job<T> = () => Promise<T>;

class InMemoryQueue {
  private current: Promise<unknown> = Promise.resolve();

  enqueue<T>(job: Job<T>): Promise<T> {
    const run = this.current.then(job, job);
    this.current = run.catch(() => undefined);
    return run;
  }
}

export const parseQueue = new InMemoryQueue();
