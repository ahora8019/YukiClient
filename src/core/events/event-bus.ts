/**
 * Minimal strongly-typed event bus.
 *
 * Handler failures are isolated: one throwing listener never prevents the
 * remaining listeners from running. Failures are reported through the
 * optional `onError` sink (wired to the core error reporter in production).
 */

export type EventHandler<M extends object, K extends keyof M> = (payload: M[K]) => void;
export type Unsubscribe = () => void;
export type EventErrorHandler<M extends object> = (error: unknown, eventType: keyof M) => void;

export class EventBus<M extends object> {
  private readonly listeners = new Map<keyof M, Set<EventHandler<M, keyof M>>>();
  private readonly onError: EventErrorHandler<M> | undefined;

  constructor(onError?: EventErrorHandler<M>) {
    this.onError = onError;
  }

  on<K extends keyof M>(type: K, handler: EventHandler<M, K>): Unsubscribe {
    let set = this.listeners.get(type);
    if (!set) {
      set = new Set();
      this.listeners.set(type, set);
    }
    // Justified cast: the internal store erases the event key. TypeScript
    // checks function parameters contravariantly, so a handler for one event
    // key cannot be widened to `keyof M` without this boundary cast. The
    // public API stays fully typed and the payload is re-narrowed on emit.
    const store = set as Set<EventHandler<M, keyof M>>;
    store.add(handler as EventHandler<M, keyof M>);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      store.delete(handler as EventHandler<M, keyof M>);
    };
  }

  emit<K extends keyof M>(type: K, payload: M[K]): void {
    const set = this.listeners.get(type);
    if (!set || set.size === 0) return;
    // Snapshot so listeners unsubscribing during emit cannot skip others.
    const snapshot = [...set];
    for (const handler of snapshot) {
      try {
        // Re-narrow to the emitted key (same variance boundary as `on`).
        (handler as EventHandler<M, K>)(payload);
      } catch (error) {
        this.onError?.(error, type);
      }
    }
  }

  listenerCount(type: keyof M): number {
    return this.listeners.get(type)?.size ?? 0;
  }
}
