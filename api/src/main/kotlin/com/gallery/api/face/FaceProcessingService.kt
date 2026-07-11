package com.gallery.api.face

import com.gallery.api.photo.PhotoRepository
import com.gallery.api.photo.PhotoStatus
import com.gallery.api.storage.StorageService
import org.slf4j.LoggerFactory
import org.springframework.scheduling.annotation.Async
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
class FaceProcessingService(
    private val photoRepository: PhotoRepository,
    private val storageService: StorageService,
    private val faceServiceClient: FaceServiceClient,
    private val faceEmbeddingRepository: FaceEmbeddingRepository,
) {
    private val log = LoggerFactory.getLogger(javaClass)

    @Async
    fun processAsync(photoId: UUID) {
        val photo = photoRepository.findById(photoId).orElse(null) ?: return

        try {
            photo.status = PhotoStatus.PROCESSING
            photoRepository.save(photo)

            val bytes = storageService.getObjectBytes(photo.storageKey)
            val faces = faceServiceClient.detectFaces(bytes, photo.storageKey.substringAfterLast('/'))

            persistFaces(photo.id, photo.ownerId, faces)

            photo.status = PhotoStatus.READY
            photoRepository.save(photo)
        } catch (ex: Exception) {
            log.error("Face processing failed for photo {}", photoId, ex)
            photo.status = PhotoStatus.FAILED
            photoRepository.save(photo)
        }
    }

    @Transactional
    fun persistFaces(photoId: UUID, ownerId: UUID, faces: List<DetectedFace>) {
        faceEmbeddingRepository.deleteForPhoto(photoId)
        faces.forEach { faceEmbeddingRepository.insert(photoId, ownerId, it) }
    }
}
