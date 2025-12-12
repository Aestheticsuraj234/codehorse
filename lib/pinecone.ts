import {Pinecone} from "@pinecone-database/pinecone"

/**
 * Pinecone client instance for vector database operations
 * Used for storing and retrieving code embeddings for RAG (Retrieval-Augmented Generation)
 */
export const pinecone = new Pinecone({
    apiKey:process.env.PINECONE_DB_API_KEY!
})

/**
 * Pinecone index instance for the "coderabbit" index
 * This index stores code embeddings for repository codebases
 */
export const pineconeIndex = pinecone.index("coderabbit")