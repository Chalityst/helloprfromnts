package com.gallery.api.storage

import jakarta.servlet.http.HttpServletRequest
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.core.io.FileSystemResource
import org.springframework.core.io.Resource
import org.springframework.http.CacheControl
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import java.time.Duration

/**
 * Upload and download endpoints for [LocalStorageService] (only when
 * `app.storage.provider=local`). Both are public: uploads are authorized by the
 * signed URL the API issued, and photos are publicly viewable anyway, like the
 * public-read bucket in the S3/MinIO setup.
 */
@RestController
@ConditionalOnProperty(prefix = "app.storage", name = ["provider"], havingValue = "local")
class LocalStorageController(private val storage: LocalStorageService) {

    @PutMapping("/api/storage/upload/{*key}")
    fun upload(
        @PathVariable key: String,
        @RequestParam expires: Long,
        @RequestParam type: String,
        @RequestParam sig: String,
        request: HttpServletRequest,
    ): ResponseEntity<Void> {
        storage.receiveUpload(key.removePrefix("/"), expires, type, sig, request.contentType, request.inputStream)
        return ResponseEntity.ok().build()
    }

    @GetMapping("/files/{*key}")
    fun download(@PathVariable key: String): ResponseEntity<Resource> {
        val file = storage.fileForDownload(key.removePrefix("/")) ?: return ResponseEntity.notFound().build()
        val type = when (file.fileName.toString().substringAfterLast('.').lowercase()) {
            "jpg", "jpeg" -> MediaType.IMAGE_JPEG
            "png" -> MediaType.IMAGE_PNG
            "webp" -> MediaType.parseMediaType("image/webp")
            else -> MediaType.APPLICATION_OCTET_STREAM
        }
        return ResponseEntity.ok()
            .contentType(type)
            // Keys are unique per upload, so files never change under the same URL.
            .cacheControl(CacheControl.maxAge(Duration.ofDays(7)).cachePublic())
            .header("X-Content-Type-Options", "nosniff")
            .body(FileSystemResource(file))
    }
}
