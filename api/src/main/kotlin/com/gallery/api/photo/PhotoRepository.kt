package com.gallery.api.photo

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import java.util.UUID

interface PhotoRepository : JpaRepository<Photo, UUID> {
    fun findAllByAlbumIdOrderByCreatedAtDesc(albumId: UUID): List<Photo>
    fun countByAlbumId(albumId: UUID): Long
    fun findFirstByAlbumIdOrderByCreatedAtDesc(albumId: UUID): Photo?

    /** Random sample of ready-to-view photos from across the whole shared library. */
    @Query(value = "select * from photos where status = 'READY' order by random() limit :limit", nativeQuery = true)
    fun findRandomReady(@Param("limit") limit: Int): List<Photo>
}
