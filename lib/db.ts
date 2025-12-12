import { PrismaClient } from "./generated/prisma/client";
import {PrismaPg} from "@prisma/adapter-pg";

/**
 * Creates a PostgreSQL adapter for Prisma using the connection string from environment variables
 */
const adapter = new PrismaPg({
    connectionString:process.env.DATABASE_URL
})

/**
 * Factory function to create a new Prisma client instance with PostgreSQL adapter
 * @returns {PrismaClient} A new Prisma client instance
 */
const prismaClientSingleton = ()=>{
    return new PrismaClient({adapter})
}

declare const globalThis: {
    prismaGlobal:ReturnType<typeof prismaClientSingleton>;
} & typeof global;

/**
 * Singleton Prisma client instance
 * In development, reuses the same instance across hot reloads to prevent multiple connections
 * In production, creates a new instance
 */
const prisma = globalThis.prismaGlobal || prismaClientSingleton();

if(process.env.NODE_ENV !== "production") globalThis.prismaGlobal = prisma;

export default prisma;