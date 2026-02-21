export interface IStorage {
  // Setup empty storage interface, backend works without DB for now.
}

export class DatabaseStorage implements IStorage {}

export const storage = new DatabaseStorage();
