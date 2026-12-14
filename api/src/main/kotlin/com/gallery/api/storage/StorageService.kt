package com.gallery.api.storage

data class PresignedUpload(val storageKey: String, val uploadUrl: String)

/**
 * Where photo files live. Clients upload directly to [presignUpload]'s URL with
 * an HTTP PUT (sending the same Content-Type), then confirm through the API.
 *
 * Two implementations, picked by `app.storage.provider`:
 * - `s3` ([S3StorageService], default): AWS S3 / Cloudflare R2 / MinIO.
 * - `local` ([LocalStorageService]): files on disk, served by the API itself — for running without Docker.
 */
interface StorageService {
    fun presignUpload(key: String, contentType: String): PresignedUpload
    fun publicUrl(key: String): String
    fun getObjectBytes(key: String): ByteArray

    /** Size in bytes of the stored object, or null if it doesn't exist. */
    fun objectSize(key: String): Long?
    fun delete(key: String)
}
