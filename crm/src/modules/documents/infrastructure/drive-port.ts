export interface DrivePort {
  upload(input: {
    fileName: string;
    mimeType: string;
    bytes: Buffer;
    parentFolderId: string;
  }): Promise<{ fileId: string; sizeBytes: number }>;

  download(fileId: string): Promise<Buffer>;

  deleteFile(fileId: string): Promise<void>;
}
