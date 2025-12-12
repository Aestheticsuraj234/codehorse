import { pineconeIndex } from "@/lib/pinecone";
import { embed } from "ai";
import { google } from "@ai-sdk/google";

/**
 * Generates a vector embedding for text using Google's text-embedding-004 model
 * @param {string} text - The text to generate an embedding for
 * @returns {Promise<number[]>} Vector embedding array
 */
export async function generateEmbedding(text:string) {
    const {embedding} = await embed({
        model:google.textEmbeddingModel("text-embedding-004"),
        value:text
    })

    return embedding;
}


/**
 * Indexes a codebase by generating embeddings for all files and storing them in Pinecone
 * Files are truncated to 8000 characters to fit within embedding model limits
 * @param {string} repoId - Repository identifier (format: "owner/repo")
 * @param {Array<{path: string, content: string}>} files - Array of file paths and contents
 * @returns {Promise<void>}
 */
export async function indexCodebase(repoId:string , files:{path:string; content:string}[]) {
    const vectors = [];

    for(const file of files){
        const content = `File: ${file.path}\n\n${file.content}`;

        const truncatedContent = content.slice(0 , 8000)

        try {
            const embedding = await generateEmbedding(truncatedContent);

            vectors.push({
                id:`${repoId}-${file.path.replace(/\//g, '_')}`,
                values:embedding,
                metadata:{
                    repoId,
                    path:file.path,
                    content:truncatedContent
                }
            })
        } catch (e) {
                console.error(`Failed to embed ${file.path}:`, e);
        }
    }
    

    if(vectors.length > 0){
        const batchSize = 100;

        for(let i = 0; i<vectors.length;i +=batchSize){
            const batch = vectors.slice(i , i+batchSize);

            await pineconeIndex.upsert(batch)
        }
    }

    console.log("indexing complete")
}


/**
 * Retrieves relevant codebase context using vector similarity search
 * @param {string} query - The search query to find relevant code
 * @param {string} repoId - Repository identifier (format: "owner/repo")
 * @param {number} topK - Number of top results to return (default: 5)
 * @returns {Promise<string[]>} Array of relevant code snippets from the codebase
 */
export async function retrieveContext(query:string , repoId:string , topK:number=5) {
    const embedding = await generateEmbedding(query);

    const results = await pineconeIndex.query({
        vector:embedding,
        filter:{repoId},
        topK,
        includeMetadata:true
    });

      return results.matches.map(match => match.metadata?.content as string).filter(Boolean);
}