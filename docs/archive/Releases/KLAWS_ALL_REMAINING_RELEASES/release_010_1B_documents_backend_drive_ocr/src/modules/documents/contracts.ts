export interface DocumentRepository {
 create(input:unknown):Promise<{documentId:string}>;
 addVersion(input:unknown):Promise<{versionId:string;versionNumber:number}>;
 getById(id:string):Promise<unknown|null>;
 search(input:unknown):Promise<unknown[]>;
}
export interface ProcessingPort {
 enqueue(input:{documentId:string;versionId:string;type:string}):Promise<{jobId:string}>;
}
