'use server'

import { db } from "./index";
import { testTable } from "./db/schema";

export async function insertNumber(number: typeof testTable.$inferInsert) {
    await db.insert(testTable).values(number);
    
}

export async function getNumbers() {
    const numbers = await db.select().from(testTable);
    return numbers;
}