package com.gallery.api.photo

import com.gallery.api.album.AlbumAccess
import com.gallery.api.audit.AuditAction
import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.common.runAfterCommit
import com.gallery.api.config.StorageProperties
import com.gallery.api.face.FaceEmbeddingRepository
import com.gallery.api.face.FaceProcessingService
import com.gallery.api.face.PhotoQualityFlags
import com.gallery.api.storage.StorageService
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

/**
 * Shared public gallery: listing photos is open to everyone. Uploading and
 * deleting are for the album's owner and team ([AlbumAccess]); an upload can
 * only be confirmed by the photographer who started it.
 */
@Service
class PhotoService(
    private val photoRepository: PhotoRepository,
    private val access: AlbumAccess,
    private val audit: AuditService,
    private val storageService: StorageService,
    private val storageProperties: StorageProperties,
    private val faceProcessingService: FaceProcessingService,
    private val faceEmbeddingRepository: FaceEmbeddingRepository,
) {

    /** Photos whose upload is confirmed; never-uploaded (PENDING) and FAILED photos stay hidden. */
    fun listForAlbum(albumId: UUID): List<PhotoResponse> {
        requireAlbumExists(albumId)
        return toResponses(photoRepository.findAllByAlbumIdAndStatusInOrderByCreatedAtDesc(albumId, PhotoStatus.VISIBLE))
    }

    /** Random sample of photos across the whole shared library, for the home page slideshow. */
    fun randomPhotos(limit: Int): List<PhotoResponse> =
        toResponses(photoRepository.findRandomReady(limit.coerceIn(1, 50)))

    @Transactional
    fun presignUpload(uploaderId: UUID, albumId: UUID, request: PresignUploadRequest): PresignUploadResponse {
        access.requireContributor(albumId, uploaderId, "upload to it")

        val contentType = request.contentType.trim().lowercase()
        // The extension comes from the validated content type, never from the client's file name.
        val extension = EXTENSIONS_BY_TYPE[contentType]
            ?: throw ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Photos must be JPEG, PNG or WebP images")
        if (request.byteSize > storageProperties.maxUploadBytes) {
            throw ApiException(HttpStatus.CONTENT_TOO_LARGE, "Photos may be at most ${storageProperties.maxUploadBytes / (1024 * 1024)} MB")
        }

        val photoId = UUID.randomUUID()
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

        val presigned = storageService.presignUpload(storageKey, contentType)
        return PresignUploadResponse(photoId = photo.id, uploadUrl = presigned.uploadUrl, storageKey = storageKey)
    }

    // No rollback on ApiException: the oversized-file branch deletes the row and then throws, and
    // that delete must stick. Every other ApiException here is thrown before anything is written.
    @Transactional(noRollbackFor = [ApiException::class])
    fun confirmUpload(userId: UUID, albumId: UUID, photoId: UUID): PhotoResponse {
        val album = access.requireContributor(albumId, userId, "upload to it")
        val photo = requirePhotoInAlbum(albumId, photoId)
        if (photo.ownerId != userId) throw ApiException(HttpStatus.FORBIDDEN, "Only the photographer who started this upload can confirm it")
        if (photo.status != PhotoStatus.PENDING) {
            throw ApiException(HttpStatus.CONFLICT, "This upload was already confirmed")
        }

        // A presigned PUT can't cap the file size, so check what actually landed in storage.
        val actualSize = storageService.objectSize(photo.storageKey)
            ?: throw ApiException(HttpStatus.BAD_REQUEST, "No uploaded file found for this photo")
        if (actualSize > storageProperties.maxUploadBytes) {
            storageService.delete(photo.storageKey)
            photoRepository.delete(photo)
            throw ApiException(HttpStatus.CONTENT_TOO_LARGE, "Uploaded file is larger than the allowed size")
        }

        photo.byteSize = actualSize
        photo.status = PhotoStatus.UPLOADED
        photoRepository.save(photo)

        // Start face processing only once UPLOADED is committed, so the async worker
        // never reads (and then overwrites) the pre-confirm row.
        runAfterCommit { faceProcessingService.processAsync(photo.id) }
        audit.record(AuditAction.PHOTO_UPLOADED, "Uploaded a picture to “${album.title}”", album.id, photo.id, userId)

        return photo.toResponse()
    }

    @Transactional
    fun delete(userId: UUID, albumId: UUID, photoId: UUID) {
        val album = access.requireContributor(albumId, userId, "delete its pictures")
        val photo = requirePhotoInAlbum(albumId, photoId)
        photoRepository.delete(photo)
        audit.record(AuditAction.PHOTO_DELETED, "Deleted a picture from “${album.title}”", album.id, photo.id, userId)
        // Remove files only after the row is gone for good: a failed commit then
        // leaves at worst an orphaned file, never a photo row pointing at nothing.
        runAfterCommit {
            storageService.delete(photo.storageKey)
            photo.thumbnailKey?.let { storageService.delete(it) }
        }
    }

    private fun requireAlbumExists(albumId: UUID) {
        access.requireAlbum(albumId)
    }

    private fun requirePhotoInAlbum(albumId: UUID, photoId: UUID): Photo =
        photoRepository.findById(photoId).orElse(null)?.takeIf { it.albumId == albumId }
            ?: throw ApiException(HttpStatus.NOT_FOUND, "Photo not found")

    /** One quality-flags query for the whole list instead of one per photo. */
    private fun toResponses(photos: List<Photo>): List<PhotoResponse> {
        val flags = faceEmbeddingRepository.findQualityFlagsForPhotos(
            photos.filter { it.status == PhotoStatus.READY }.map { it.id }
        )
        return photos.map { it.toResponse(flags[it.id]) }
    }

    private fun Photo.toResponse(flags: PhotoQualityFlags? = null): PhotoResponse {
        val warnings = mutableListOf<String>()
        if (status == PhotoStatus.READY && flags != null) {
            if (flags.isBlurry) warnings += "blurry"
            if (flags.isExtremeAngle) warnings += "extreme_angle"
            if (flags.maskSuspected) warnings += "mask_suspected"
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

    private companion object {
        val EXTENSIONS_BY_TYPE = mapOf(
            "image/jpeg" to "jpg",
            "image/png" to "png",
            "image/webp" to "webp",
        )
    }
}
