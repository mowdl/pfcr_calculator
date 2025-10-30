'use server'

import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { testTable } from './db/schema';

const db = drizzle(process.env.DATABASE_URL!);


export async function insertNumber(number: typeof testTable.$inferInsert) {
    await db.insert(testTable).values(number);
    
}

export async function getNumbers() {
    const numbers = await db.select().from(testTable);
    return numbers;
}
