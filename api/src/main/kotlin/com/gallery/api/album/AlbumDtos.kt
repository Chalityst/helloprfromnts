package com.gallery.api.album

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Pattern
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.UUID

private const val HEX_COLOR = "^#[0-9a-fA-F]{6}$"

data class CreateAlbumRequest(
    @field:NotBlank @field:Size(max = 255) val title: String,
    @field:Size(max = 2000) val description: String? = null,
    @field:Pattern(regexp = HEX_COLOR) val colorFrom: String? = null,
    @field:Pattern(regexp = HEX_COLOR) val colorTo: String? = null,
)

data class UpdateAlbumRequest(
    @field:NotBlank @field:Size(max = 255) val title: String,
    @field:Size(max = 2000) val description: String? = null,
    @field:Pattern(regexp = HEX_COLOR) val colorFrom: String? = null,
    @field:Pattern(regexp = HEX_COLOR) val colorTo: String? = null,
)

data class AlbumResponse(
    val id: UUID,
    val title: String,
    val description: String?,
    val coverPhotoUrl: String?,
    val photoCount: Long,
    val createdAt: Instant,
    val colorFrom: String,
    val colorTo: String,
)
