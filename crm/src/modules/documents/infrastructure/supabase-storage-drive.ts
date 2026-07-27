import { createClient } from "@supabase/supabase-js"

const STORAGE_BUCKET = "documents"

export class SupabaseStorageDrive {
  private readonly client: ReturnType<typeof createClient>

  constructor() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) throw new Error("Missing Supabase credentials")
    this.client = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }

  async upload(input: {
    fileName: string
    mimeType: string
    bytes: Buffer
    parentFolderId: string
  }): Promise<{ fileId: string; sizeBytes: number }> {
    const filePath = `${input.parentFolderId}/${Date.now()}_${input.fileName}`
    const { data, error } = await this.client.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, input.bytes, {
        contentType: input.mimeType,
        upsert: false,
      })
    if (error) throw new Error(`storage_upload_failed:${error.message}`)
    return { fileId: data.path, sizeBytes: input.bytes.length }
  }

  async download(fileId: string): Promise<Buffer> {
    const { data, error } = await this.client.storage
      .from(STORAGE_BUCKET)
      .download(fileId)
    if (error) throw new Error(`storage_download_failed:${error.message}`)
    const arrayBuffer = await data.arrayBuffer()
    return Buffer.from(arrayBuffer)
  }

  async deleteFile(fileId: string): Promise<void> {
    const { error } = await this.client.storage
      .from(STORAGE_BUCKET)
      .remove([fileId])
    if (error) throw new Error(`storage_delete_failed:${error.message}`)
  }

  getPublicUrl(fileId: string): string {
    const { data } = this.client.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(fileId)
    return data.publicUrl
  }
}
