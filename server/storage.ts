import { users, type User, type InsertUser } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(whatsappId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, update: Partial<User>): Promise<User>;
  getAllUsers(): Promise<User[]>;
  incrementDownload(whatsappId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(whatsappId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.whatsappId, whatsappId));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, update: Partial<User>): Promise<User> {
    const [user] = await db.update(users).set(update).where(eq(users.id, id)).returning();
    if (!user) throw new Error("User not found");
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    try {
      return await db.select().from(users);
    } catch (error) {
      console.error("Database Error in getAllUsers:", error);
      return [];
    }
  }

  async incrementDownload(whatsappId: string): Promise<void> {
    const user = await this.getUser(whatsappId);
    if (!user) {
      await this.createUser({ whatsappId, isPremium: false, downloadCount: 1 });
    } else {
      await db.update(users)
        .set({ downloadCount: user.downloadCount + 1 })
        .where(eq(users.whatsappId, whatsappId));
    }
  }
}

export const storage = new DatabaseStorage();
