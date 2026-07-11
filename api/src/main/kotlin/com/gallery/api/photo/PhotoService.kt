package com.gallery.api.photo

import com.gallery.api.album.AlbumRepository
import com.gallery.api.common.ApiException
import com.gallery.api.face.FaceEmbeddingRepository
import com.gallery.api.face.FaceProcessingService
import com.gallery.api.storage.StorageService
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

/**
 * Shared public gallery: listing photos is open to everyone. Presigning an
 * upload, confirming it, and deleting require a signed-in account, but any
 * account may act on any album/photo (not restricted to its original uploader).
 */
@Service
class PhotoService(
    private val photoRepository: PhotoRepository,
    private val albumRepository: AlbumRepository,
    private val storageService: StorageService,
    private val faceProcessingService: FaceProcessingService,
    private val faceEmbeddingRepository: FaceEmbeddingRepository,
) {

    fun listForAlbum(albumId: UUID): List<PhotoResponse> {
        requireAlbumExists(albumId)
        return photoRepository.findAllByAlbumIdOrderByCreatedAtDesc(albumId).map { it.toResponse() }
    }

    /** Random sample of photos across the whole shared library, for the home page slideshow. */
    fun randomPhotos(limit: Int): List<PhotoResponse> =
        photoRepository.findRandomReady(limit.coerceIn(1, 50)).map { it.toResponse() }

    @Transactional
    fun presignUpload(uploaderId: UUID, albumId: UUID, request: PresignUploadRequest): PresignUploadResponse {
        requireAlbumExists(albumId)

        val photoId = UUID.randomUUID()
        val extension = request.fileName.substringAfterLast('.', "jpg")
        val storageKey = "photos/$uploaderId/$albumId/$photoId.$extension"

        val photo = Photo(
            id = photoId,
            albumId = albumId,
            ownerId = uploaderId,
            storageKey = storageKey,
            width = request.width,
            height = request.height,
            byteSize = request.byteSize,
        )
        photoRepository.save(photo)

        val presigned = storageService.presignUpload(storageKey, request.contentType)
        return PresignUploadResponse(photoId = photo.id, uploadUrl = presigned.uploadUrl, storageKey = storageKey)
    }

    @Transactional
    fun confirmUpload(photoId: UUID): PhotoResponse {
        val photo = photoRepository.findById(photoId).orElse(null)
            ?: throw ApiException(HttpStatus.NOT_FOUND, "Photo not found")

        photo.status = PhotoStatus.UPLOADED
        photoRepository.save(photo)

        faceProcessingService.processAsync(photo.id)

        return photo.toResponse()
    }

    @Transactional
    fun delete(photoId: UUID) {
        val photo = photoRepository.findById(photoId).orElse(null)
            ?: throw ApiException(HttpStatus.NOT_FOUND, "Photo not found")
        storageService.delete(photo.storageKey)
        photo.thumbnailKey?.let { storageService.delete(it) }
        photoRepository.delete(photo)
    }

    private fun requireAlbumExists(albumId: UUID) {
        albumRepository.findById(albumId).orElse(null)
            ?: throw ApiException(HttpStatus.NOT_FOUND, "Album not found")
    }

    private fun Photo.toResponse(): PhotoResponse {
        val warnings = mutableListOf<String>()
        if (status == PhotoStatus.READY) {
            faceEmbeddingRepository.findQualityFlagsForPhoto(id)?.let { flags ->
                if (flags.isBlurry) warnings += "blurry"
                if (flags.isExtremeAngle) warnings += "extreme_angle"
                if (flags.maskSuspected) warnings += "mask_suspected"
            }
        }

        return PhotoResponse(
            id = id,
            albumId = albumId,
            url = storageService.publicUrl(storageKey),
            width = width,
            height = height,
            status = status,
            takenAt = takenAt,
            createdAt = createdAt,
            qualityWarnings = warnings,
        )
    }
}
