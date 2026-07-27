import { createHash } from "node:crypto";
import type { CustomerDocumentStorage } from "../application/contracts";

export class GoogleDriveCustomerDocumentStorage
  implements CustomerDocumentStorage
{
  async upload(input: {
    customerId: string;
    fileName: string;
    mimeType: string;
    bytes: Uint8Array;
  }): Promise<{ driveFileId: string; driveFolderId: string; sizeBytes: number; sha256: string }> {
    const sha256 = createHash("sha256").update(input.bytes).digest("hex");

    // TODO:
    // localizar/criar pasta do cliente;
    // enviar ao Google Drive;
    // aplicar permissões mínimas;
    // retornar ids;
    // nunca persistir binário no Supabase.
    throw new Error(`NOT_IMPLEMENTED:${sha256}`);
  }
}
