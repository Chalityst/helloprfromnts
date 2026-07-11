package com.gallery.api.album

import com.gallery.api.common.ApiException
import com.gallery.api.photo.PhotoRepository
import com.gallery.api.storage.StorageService
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.util.UUID

/**
 * Shared public gallery: browsing is open to everyone, listed as one library
 * across all uploaders. Creating/editing/deleting requires a signed-in account,
 * but isn't restricted to the album's original creator.
 */
@Service
class AlbumService(
    private val albumRepository: AlbumRepository,
    private val photoRepository: PhotoRepository,
    private val storageService: StorageService,
) {

    fun list(): List<AlbumResponse> =
        albumRepository.findAllByOrderByCreatedAtDesc().map { it.toResponse() }

    fun get(albumId: UUID): AlbumResponse = requireExists(albumId).toResponse()

    @Transactional
    fun create(ownerId: UUID, request: CreateAlbumRequest): AlbumResponse {
        val album = Album(
            ownerId = ownerId,
            title = request.title,
            description = request.description,
            colorFrom = request.colorFrom ?: "#38bdf8",
            colorTo = request.colorTo ?: "#0ea5e9",
        )
        albumRepository.save(album)
        return album.toResponse()
    }

    @Transactional
    fun update(albumId: UUID, request: UpdateAlbumRequest): AlbumResponse {
        val album = requireExists(albumId)
        album.title = request.title
        album.description = request.description
        request.colorFrom?.let { album.colorFrom = it }
        request.colorTo?.let { album.colorTo = it }
        album.updatedAt = Instant.now()
        return album.toResponse()
    }

    @Transactional
    fun delete(albumId: UUID) {
        val album = requireExists(albumId)
        albumRepository.delete(album)
    }

    private fun requireExists(albumId: UUID): Album =
        albumRepository.findById(albumId).orElse(null)
            ?: throw ApiException(HttpStatus.NOT_FOUND, "Album not found")

    private fun Album.toResponse(): AlbumResponse {
        val coverPhoto = coverPhotoId?.let { photoRepository.findById(it).orElse(null) }
            ?: photoRepository.findFirstByAlbumIdOrderByCreatedAtDesc(id)
        val coverUrl = coverPhoto?.let { storageService.publicUrl(it.thumbnailKey ?: it.storageKey) }
        return AlbumResponse(
            id = id,
            title = title,
            description = description,
            coverPhotoUrl = coverUrl,
            photoCount = photoRepository.countByAlbumId(id),
            createdAt = createdAt,
            colorFrom = colorFrom,
            colorTo = colorTo,
        )
    }
}
