package com.gallery.api.photo

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.transaction.annotation.Transactional
import org.springframework.data.repository.query.Param
import java.util.UUID

interface PhotoRepository : JpaRepository<Photo, UUID> {
    fun findAllByAlbumIdAndStatusInOrderByCreatedAtDesc(albumId: UUID, statuses: Collection<PhotoStatus>): List<Photo>

    /** Rows of [albumId, count] for the given albums — one query for a whole album list. */
    @Query(
        "select p.albumId, count(p) from Photo p " +
            "where p.albumId in :albumIds and p.status in :statuses group by p.albumId"
    )
    fun countByAlbums(
        @Param("albumIds") albumIds: Collection<UUID>,
        @Param("statuses") statuses: Collection<PhotoStatus>,
    ): List<Array<Any>>

    /** The newest photo in each of the given albums (ties may return more than one per album). */
    @Query(
        "select p from Photo p where p.albumId in :albumIds and p.status in :statuses and p.createdAt = " +
            "(select max(p2.createdAt) from Photo p2 where p2.albumId = p.albumId and p2.status in :statuses)"
    )
    fun findLatestByAlbums(
        @Param("albumIds") albumIds: Collection<UUID>,
        @Param("statuses") statuses: Collection<PhotoStatus>,
    ): List<Photo>

    /** Every stored file key (originals and thumbnails) in an album, whatever the photo status. */
    @Query("select p.storageKey from Photo p where p.albumId = :albumId")
    fun findStorageKeysByAlbumId(@Param("albumId") albumId: UUID): List<String>

    @Query("select p.thumbnailKey from Photo p where p.albumId = :albumId and p.thumbnailKey is not null")
    fun findThumbnailKeysByAlbumId(@Param("albumId") albumId: UUID): List<String>

    /** Sets the status without loading/merging the entity; returns 0 if the photo no longer exists. */
    @Transactional
    @Modifying
    @Query("update Photo p set p.status = :status where p.id = :id")
    fun updateStatus(@Param("id") id: UUID, @Param("status") status: PhotoStatus): Int

    /** Random sample of ready-to-view photos from across the whole shared library. */
    @Query(value = "select * from photos where status = 'READY' order by random() limit :limit", nativeQuery = true)
    fun findRandomReady(@Param("limit") limit: Int): List<Photo>
}
