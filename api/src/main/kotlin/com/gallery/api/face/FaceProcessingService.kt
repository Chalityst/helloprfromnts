package com.gallery.api.face

import com.gallery.api.photo.PhotoRepository
import com.gallery.api.photo.PhotoStatus
import com.gallery.api.storage.StorageService
import org.slf4j.LoggerFactory
import org.springframework.scheduling.annotation.Async
import org.springframework.stereotype.Service
import org.springframework.transaction.support.TransactionTemplate
import java.util.UUID

@Service
class FaceProcessingService(
    private val photoRepository: PhotoRepository,
    private val storageService: StorageService,
    private val faceServiceClient: FaceServiceClient,
    private val faceEmbeddingRepository: FaceEmbeddingRepository,
    private val transactionTemplate: TransactionTemplate,
) {
    private val log = LoggerFactory.getLogger(javaClass)

    /**
     * Status changes go through targeted UPDATEs, never save(): if the photo is
     * deleted while this runs, an update touches no rows, whereas merging the
     * detached entity would insert the deleted photo back.
     */
    @Async
    fun processAsync(photoId: UUID) {
        val photo = photoRepository.findById(photoId).orElse(null) ?: return

        try {
            if (photoRepository.updateStatus(photoId, PhotoStatus.PROCESSING) == 0) return

            val bytes = storageService.getObjectBytes(photo.storageKey)
            val faces = faceServiceClient.detectFaces(bytes, photo.storageKey.substringAfterLast('/'))

            // Old faces out, new faces in, READY on — all or nothing.
            transactionTemplate.executeWithoutResult {
                faceEmbeddingRepository.deleteForPhoto(photoId)
                faces.forEach { faceEmbeddingRepository.insert(photoId, photo.ownerId, it) }
                photoRepository.updateStatus(photoId, PhotoStatus.READY)
            }
        } catch (ex: Exception) {
            log.error("Face processing failed for photo {}", photoId, ex)
            runCatching { photoRepository.updateStatus(photoId, PhotoStatus.FAILED) }
                .onFailure { log.error("Could not mark photo {} as FAILED", photoId, it) }
        }
    }
}
