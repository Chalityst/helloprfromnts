package com.gallery.api.photo

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

enum class PhotoStatus {
    PENDING,      // presigned URL issued, upload not confirmed yet
    UPLOADED,     // client confirmed the S3 upload
    PROCESSING,   // face detection/embedding in progress
    READY,        // fully processed, searchable
    FAILED;       // face processing failed (often an undecodable file)

    companion object {
        /**
         * Statuses shown in the public gallery: the file is confirmed in storage.
         * PENDING (never uploaded) and FAILED (likely unreadable) stay hidden.
         */
        val VISIBLE: Set<PhotoStatus> = setOf(UPLOADED, PROCESSING, READY)
    }
}

@Entity
@Table(name = "photos")
class Photo(
    @Id
    var id: UUID = UUID.randomUUID(),

    @Column(name = "album_id", nullable = false)
    var albumId: UUID,

    @Column(name = "owner_id", nullable = false)
    var ownerId: UUID,

    @Column(name = "storage_key", nullable = false)
    var storageKey: String,

    @Column(name = "thumbnail_key")
    var thumbnailKey: String? = null,

    @Column
    var width: Int? = null,

    @Column
    var height: Int? = null,

    @Column(name = "byte_size")
    var byteSize: Long? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: PhotoStatus = PhotoStatus.PENDING,

    @Column(name = "taken_at")
    var takenAt: Instant? = null,

    @Column(name = "created_at", nullable = false)
    var createdAt: Instant = Instant.now(),
)
