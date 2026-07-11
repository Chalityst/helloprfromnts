package com.gallery.api.album

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

@Entity
@Table(name = "albums")
class Album(
    @Id
    val id: UUID = UUID.randomUUID(),

    @Column(name = "owner_id", nullable = false)
    val ownerId: UUID,

    @Column(nullable = false)
    var title: String,

    @Column
    var description: String? = null,

    @Column(name = "cover_photo_id")
    var coverPhotoId: UUID? = null,

    /** Team-color gradient (hex, e.g. "#c165ff") shown behind the album's title. */
    @Column(name = "color_from", nullable = false)
    var colorFrom: String = "#38bdf8",

    @Column(name = "color_to", nullable = false)
    var colorTo: String = "#0ea5e9",

    @Column(name = "created_at", nullable = false)
    val createdAt: Instant = Instant.now(),

    @Column(name = "updated_at", nullable = false)
    var updatedAt: Instant = Instant.now(),
)
