import type { KeyValueStore } from "../../contracts/storage";
import type { Profile } from "../../contracts/profiles";
import { err, isJsonValue, ok, type JsonValue, type Result } from "../../shared/types";
import { makeValidationError, type ValidationError } from "../../core/errors/launcher-error";
import { validateProfile } from "./profile-validation";

const STORAGE_KEY = "profiles:index";

/**
 * Profile persistence through an injected `KeyValueStore` (dependency
 * inversion: this class never touches AsyncStorage or native APIs directly).
 * All writes are revalidated; unknown stored entries are ignored on read.
 */
export class ProfileManager {
  private readonly storage: KeyValueStore;

  constructor(storage: KeyValueStore) {
    this.storage = storage;
  }

  async create(input: unknown): Promise<Result<Profile, readonly ValidationError[]>> {
    const validated = validateProfile(input);
    if (!validated.ok) {
      return err(validated.error);
    }

    const index = await this.readIndex();
    if (index[validated.value.id] !== undefined) {
      return err([makeValidationError("id", "profile already exists")]);
    }

    index[validated.value.id] = validated.value;
    await this.writeIndex(index);
    return ok(validated.value);
  }

  async get(id: string): Promise<Profile | undefined> {
    const index = await this.readIndex();
    return index[id];
  }

  async list(): Promise<readonly Profile[]> {
    const index = await this.readIndex();
    return Object.values(index);
  }

  async update(id: string, patch: Partial<Profile>): Promise<Result<Profile, readonly ValidationError[]>> {
    const index = await this.readIndex();
    const current = index[id];
    if (!current) {
      return err([makeValidationError("id", `profile "${id}" not found`)]);
    }

    // The id is immutable: patches can never rename a stored profile.
    const merged = { ...current, ...patch, id };
    const validated = validateProfile(merged);
    if (!validated.ok) {
      return err(validated.error);
    }

    index[id] = validated.value;
    await this.writeIndex(index);
    return ok(validated.value);
  }

  /** Idempotent: removing a missing profile is not an error. */
  async remove(id: string): Promise<void> {
    const index = await this.readIndex();
    if (index[id] === undefined) return;
    delete index[id];
    await this.writeIndex(index);
  }

  private async readIndex(): Promise<Record<string, Profile>> {
    const raw = await this.storage.get(STORAGE_KEY);
    const profiles: Record<string, Profile> = {};
    if (raw === undefined || typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      return profiles;
    }
    for (const [id, entry] of Object.entries(raw)) {
      const validated = validateProfile(entry);
      if (validated.ok && validated.value.id === id) {
        profiles[id] = validated.value;
      }
      // Invalid or mismatched stored entries are ignored (never surfaced as
      // fake profiles).
    }
    return profiles;
  }

  private async writeIndex(index: Record<string, Profile>): Promise<void> {
    const payload: Record<string, JsonValue> = {};
    for (const [id, profile] of Object.entries(index)) {
      if (isJsonValue(profile)) {
        payload[id] = profile;
      }
    }
    await this.storage.set(STORAGE_KEY, payload);
  }
}
