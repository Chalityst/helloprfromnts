package com.gallery.api.face

import com.pgvector.PGvector
import org.springframework.jdbc.core.RowMapper
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Repository
import java.util.UUID

data class FaceMatch(
    val photoId: UUID,
    val albumId: UUID,
    /** Cosine similarity in [0,1]; 1.0 = identical embedding. */
    val similarity: Double,
)

/** Aggregated (any-face) quality flags for a photo's indexed faces. */
data class PhotoQualityFlags(
    val isBlurry: Boolean,
    val isExtremeAngle: Boolean,
    val maskSuspected: Boolean,
)

@Repository
class FaceEmbeddingRepository(private val jdbcClient: JdbcClient) {

    fun insert(photoId: UUID, ownerId: UUID, face: DetectedFace) {
        val (x, y, w, h) = face.bbox
        jdbcClient.sql(
            """
            insert into face_embeddings (
                photo_id, owner_id, bbox_x, bbox_y, bbox_width, bbox_height, embedding,
                detection_score, blur_score, is_blurry, yaw_ratio, is_extreme_angle, mask_suspected
            )
            values (
                :photoId, :ownerId, :x, :y, :w, :h, :embedding,
                :detectionScore, :blurScore, :isBlurry, :yawRatio, :isExtremeAngle, :maskSuspected
            )
            """.trimIndent()
        )
            .param("photoId", photoId)
            .param("ownerId", ownerId)
            .param("x", x)
            .param("y", y)
            .param("w", w)
            .param("h", h)
            .param("embedding", PGvector(face.embedding.toFloatArray()))
            .param("detectionScore", face.detectionScore)
            .param("blurScore", face.quality.blurScore)
            .param("isBlurry", face.quality.isBlurry)
            .param("yawRatio", face.quality.yawRatio)
            .param("isExtremeAngle", face.quality.isExtremeAngle)
            .param("maskSuspected", face.quality.maskSuspected)
            .update()
    }

    fun deleteForPhoto(photoId: UUID) {
        jdbcClient.sql("delete from face_embeddings where photo_id = :photoId")
            .param("photoId", photoId)
            .update()
    }

    /** Aggregated quality flags for many photos in one query; photos with no faces are absent. */
    fun findQualityFlagsForPhotos(photoIds: Collection<UUID>): Map<UUID, PhotoQualityFlags> {
        if (photoIds.isEmpty()) return emptyMap()
        return jdbcClient.sql(
            """
            select
                photo_id,
                bool_or(is_blurry) as is_blurry,
                bool_or(is_extreme_angle) as is_extreme_angle,
                bool_or(mask_suspected) as mask_suspected
            from face_embeddings
            where photo_id in (:photoIds)
            group by photo_id
            """.trimIndent()
        )
            .param("photoIds", photoIds)
            .query { rs, _ ->
                rs.getObject("photo_id", UUID::class.java) to PhotoQualityFlags(
                    isBlurry = rs.getBoolean("is_blurry"),
                    isExtremeAngle = rs.getBoolean("is_extreme_angle"),
                    maskSuspected = rs.getBoolean("mask_suspected"),
                )
            }
            .list()
            .toMap()
    }

    /**
     * Finds photos whose faces are closest (cosine similarity) to [queryEmbedding],
     * across the whole shared library, above [minSimilarity]. One row per matching
     * READY photo (its best-matching face), best matches first, at most [limit].
     */
    fun findSimilarPhotos(
        queryEmbedding: FloatArray,
        minSimilarity: Double,
        limit: Int = 100,
    ): List<FaceMatch> {
        val maxDistance = 1.0 - minSimilarity // pgvector cosine distance = 1 - cosine similarity

        // DISTINCT ON needs photo_id as the leading sort key, so the best face per
        // photo is picked in the inner query and the ranking + LIMIT happen outside it.
        // (Limiting the inner query would keep the lowest photo IDs, not the best matches.)
        return jdbcClient.sql(
            """
            select photo_id, album_id, similarity
            from (
                select distinct on (fe.photo_id)
                    fe.photo_id as photo_id,
                    p.album_id as album_id,
                    1 - (fe.embedding <=> :query) as similarity
                from face_embeddings fe
                join photos p on p.id = fe.photo_id
                where p.status = 'READY'
                  and (fe.embedding <=> :query) <= :maxDistance
                order by fe.photo_id, fe.embedding <=> :query
            ) best
            order by similarity desc
            limit :limit
            """.trimIndent()
        )
            .param("query", PGvector(queryEmbedding))
            .param("maxDistance", maxDistance)
            .param("limit", limit)
            .query(faceMatchRowMapper)
            .list()
    }

    private val faceMatchRowMapper = RowMapper { rs, _ ->
        FaceMatch(
            photoId = rs.getObject("photo_id", UUID::class.java),
            albumId = rs.getObject("album_id", UUID::class.java),
            similarity = rs.getDouble("similarity"),
        )
    }
}

private operator fun List<Float>.component1() = this[0]
private operator fun List<Float>.component2() = this[1]
private operator fun List<Float>.component3() = this[2]
private operator fun List<Float>.component4() = this[3]
