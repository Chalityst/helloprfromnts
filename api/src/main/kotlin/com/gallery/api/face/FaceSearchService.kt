package com.gallery.api.face

import com.gallery.api.common.ApiException
import com.gallery.api.config.FaceServiceProperties
import com.gallery.api.photo.PhotoRepository
import com.gallery.api.storage.StorageService
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.web.multipart.MultipartFile
import kotlin.math.sqrt

@Service
class FaceSearchService(
    private val faceServiceClient: FaceServiceClient,
    private val faceEmbeddingRepository: FaceEmbeddingRepository,
    private val photoRepository: PhotoRepository,
    private val storageService: StorageService,
    private val faceServiceProperties: FaceServiceProperties,
) {

    /**
     * Accepts one or more selfies of the same person (e.g. different angles) and
     * averages their embeddings into a single, steadier query vector before
     * searching — smooths out a single bad-angle or blurry shot.
     */
    fun searchByFace(selfies: List<MultipartFile>): FaceSearchResponse {
        if (selfies.isEmpty()) {
            throw ApiException(HttpStatus.BAD_REQUEST, "At least one selfie is required")
        }

        val queryWarnings = linkedSetOf<String>()
        val embeddings = mutableListOf<FloatArray>()

        for (selfie in selfies) {
            val faces = faceServiceClient.detectFaces(selfie)
            val face = faces.maxByOrNull { it.bbox[2] * it.bbox[3] } ?: continue // largest face in this selfie

            if (face.quality.isBlurry) queryWarnings += "blurry"
            if (face.quality.isExtremeAngle) queryWarnings += "extreme_angle"
            if (face.quality.maskSuspected) queryWarnings += "mask_suspected"

            embeddings += face.embedding.toFloatArray()
        }

        if (embeddings.isEmpty()) {
            throw ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "No face detected in the uploaded photo(s)")
        }

        val queryEmbedding = averageAndNormalize(embeddings)

        val matches = faceEmbeddingRepository.findSimilarPhotos(
            queryEmbedding = queryEmbedding,
            minSimilarity = faceServiceProperties.matchThreshold,
        )

        val results = matches.mapNotNull { match ->
            val photo = photoRepository.findById(match.photoId).orElse(null) ?: return@mapNotNull null
            FaceSearchResult(
                photoId = match.photoId,
                albumId = match.albumId,
                photoUrl = storageService.publicUrl(photo.thumbnailKey ?: photo.storageKey),
                confidence = match.similarity,
            )
        }

        return FaceSearchResponse(results = results, queryWarnings = queryWarnings.toList())
    }

    private fun averageAndNormalize(embeddings: List<FloatArray>): FloatArray {
        val dim = embeddings.first().size
        val sum = FloatArray(dim)
        for (embedding in embeddings) {
            for (i in 0 until dim) sum[i] += embedding[i]
        }
        val count = embeddings.size.toFloat()
        for (i in 0 until dim) sum[i] = sum[i] / count

        val norm = sqrt(sum.sumOf { (it * it).toDouble() }).toFloat()
        if (norm > 0f) for (i in 0 until dim) sum[i] = sum[i] / norm
        return sum
    }
}
