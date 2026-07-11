package com.gallery.api.album

import org.springframework.data.jpa.repository.JpaRepository
import java.util.UUID

interface AlbumRepository : JpaRepository<Album, UUID> {
    fun findAllByOrderByCreatedAtDesc(): List<Album>
}
