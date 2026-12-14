package com.gallery.api.photo

import jakarta.validation.constraints.Min
import jakarta.validation.constraints.NotBlank
import java.time.Instant
import java.util.UUID

data class PresignUploadRequest(
    @field:NotBlank val fileName: String,
    /** image/jpeg, image/png or image/webp. Signed into the upload URL, so the PUT must send the same type. */
    @field:NotBlank val contentType: String,
    @field:Min(1) val width: Int,
    @field:Min(1) val height: Int,
    @field:Min(1) val byteSize: Long,
)

data class PresignUploadResponse(
    val photoId: UUID,
    val uploadUrl: String,
    val storageKey: String,
)

data class PhotoResponse(
    val id: UUID,
    val albumId: UUID,
    val url: String,
    val width: Int?,
    val height: Int?,
    val status: PhotoStatus,
    val takenAt: Instant?,
    val createdAt: Instant,
    /** e.g. "blurry", "extreme_angle", "mask_suspected" — empty if no faces or all clean. */
    val qualityWarnings: List<String> = emptyList(),
)
