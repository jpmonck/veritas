/**
 * Request deduplication utility
 * Prevents duplicate API calls for the same request within a short time window
 */

interface PendingRequest {
  promise: Promise<any>;
  timestamp: number;
}

class RequestDeduplicator {
  private pending = new Map<string, PendingRequest>();
  private readonly DEDUP_WINDOW = 1000; // 1 second - requests within this window are deduplicated

  async dedupe<T>(
    key: string,
    fn: () => Promise<T>,
    window: number = this.DEDUP_WINDOW
  ): Promise<T> {
    const now = Date.now();
    const existing = this.pending.get(key);

    // If there's a pending request within the dedup window, return it
    if (existing && (now - existing.timestamp) < window) {
      return existing.promise as Promise<T>;
    }

    // Create new request
    const promise = fn().finally(() => {
      // Clean up after request completes
      const current = this.pending.get(key);
      if (current?.promise === promise) {
        this.pending.delete(key);
      }
    });

    this.pending.set(key, { promise, timestamp: now });
    return promise;
  }

  clear() {
    this.pending.clear();
  }
}

export const requestDeduplicator = new RequestDeduplicator();

