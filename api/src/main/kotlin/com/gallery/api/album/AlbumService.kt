package com.gallery.api.album

import com.gallery.api.audit.AuditAction
import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.common.runAfterCommit
import com.gallery.api.photo.Photo
import com.gallery.api.photo.PhotoRepository
import com.gallery.api.photo.PhotoStatus
import com.gallery.api.storage.StorageService
import com.gallery.api.team.AlbumMemberRepository
import com.gallery.api.user.UserRepository
import com.gallery.api.user.toSummary
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.util.UUID

/**
 * Shared public gallery: browsing is open to everyone, listed as one library
 * across all photographers. Changes go through [AlbumAccess]: the owner controls
 * the album and its team; team members may add and remove photos.
 */
@Service
class AlbumService(
    private val albumRepository: AlbumRepository,
    private val photoRepository: PhotoRepository,
    private val userRepository: UserRepository,
    private val members: AlbumMemberRepository,
    private val access: AlbumAccess,
    private val audit: AuditService,
    private val storageService: StorageService,
) {
    private val log = LoggerFactory.getLogger(javaClass)

    fun list(): List<AlbumResponse> = toResponses(albumRepository.findAllByOrderByCreatedAtDesc())

    fun get(albumId: UUID): AlbumResponse = toResponses(listOf(access.requireAlbum(albumId))).single()

    @Transactional
    fun create(ownerId: UUID, request: CreateAlbumRequest): AlbumResponse {
        val album = Album(
            ownerId = ownerId,
            title = request.title,
            description = request.description,
            colorFrom = request.colorFrom ?: "#38bdf8",
            colorTo = request.colorTo ?: "#0ea5e9",
        )
        albumRepository.save(album)
        audit.record(AuditAction.ALBUM_CREATED, "Created album “${album.title}”", album.id, album.id, ownerId)
        return toResponses(listOf(album)).single()
    }

    @Transactional
    fun update(userId: UUID, albumId: UUID, request: UpdateAlbumRequest): AlbumResponse {
        val album = access.requireOwner(albumId, userId, "edit it")
        val changes = buildList {
            if (album.title != request.title) add("title “${album.title}” → “${request.title}”")
            if (album.description != request.description) add("description")
            if ((request.colorFrom ?: album.colorFrom) != album.colorFrom || (request.colorTo ?: album.colorTo) != album.colorTo) add("colours")
        }
        album.title = request.title
        album.description = request.description
        request.colorFrom?.let { album.colorFrom = it }
        request.colorTo?.let { album.colorTo = it }
        album.updatedAt = Instant.now()
        if (changes.isNotEmpty()) {
            audit.record(AuditAction.ALBUM_UPDATED, "Edited album “${album.title}”: ${changes.joinToString(", ")}", album.id, album.id, userId)
        }
        return toResponses(listOf(album)).single()
    }

    /** Deletes the album (the database cascades to its photos, faces, team and stats), then its stored files. */
    @Transactional
    fun delete(userId: UUID, albumId: UUID) {
        val album = access.requireOwner(albumId, userId, "delete it")
        val photoKeys = photoRepository.findStorageKeysByAlbumId(albumId)
        val keys = photoKeys + photoRepository.findThumbnailKeysByAlbumId(albumId)
        val pictures = if (photoKeys.size == 1) "1 picture" else "${photoKeys.size} pictures"
        // Recorded before the delete, while the album (and so its owner) can still be looked up.
        audit.record(AuditAction.ALBUM_DELETED, "Deleted album “${album.title}” with $pictures", album.id, album.id, userId)
        albumRepository.delete(album)

        runAfterCommit {
            keys.forEach { key ->
                runCatching { storageService.delete(key) }
                    .onFailure { log.warn("Could not delete stored file {} of deleted album {}", key, albumId, it) }
            }
        }
    }

    @Transactional
    fun addMember(userId: UUID, albumId: UUID, memberId: UUID): AlbumResponse {
        val album = access.requireOwner(albumId, userId, "manage its team")
        val member = userRepository.findById(memberId).orElse(null)
            ?: throw ApiException(HttpStatus.NOT_FOUND, "Photographer not found")
        if (member.id == album.ownerId) throw ApiException(HttpStatus.BAD_REQUEST, "The owner is already on the team")
        if (!members.add(album.id, member.id, userId)) {
            throw ApiException(HttpStatus.CONFLICT, "${member.displayName} is already on this album's team")
        }
        audit.record(AuditAction.MEMBER_ADDED, "Added ${member.displayName} (@${member.username}) to “${album.title}”", album.id, member.id, userId)
        return toResponses(listOf(album)).single()
    }

    /** The owner can remove anyone; a member can remove themself (leave). */
    @Transactional
    fun removeMember(userId: UUID, albumId: UUID, memberId: UUID): AlbumResponse {
        val album = if (memberId == userId) access.requireAlbum(albumId) else access.requireOwner(albumId, userId, "manage its team")
        val member = userRepository.findById(memberId).orElse(null)
        if (!members.remove(album.id, memberId)) throw ApiException(HttpStatus.NOT_FOUND, "Not on this album's team")
        val who = member?.let { "${it.displayName} (@${it.username})" } ?: "a photographer"
        val summary = if (memberId == userId) "Left the team of “${album.title}”" else "Removed $who from “${album.title}”"
        audit.record(AuditAction.MEMBER_REMOVED, summary, album.id, memberId, userId)
        return toResponses(listOf(album)).single()
    }

    /** Builds responses for many albums with a fixed number of queries, not several per album. */
    private fun toResponses(albums: List<Album>): List<AlbumResponse> {
        if (albums.isEmpty()) return emptyList()
        val visible = PhotoStatus.VISIBLE
        val ids = albums.map { it.id }

        val counts = photoRepository.countByAlbums(ids, visible)
            .associate { (albumId, count) -> albumId as UUID to (count as Number).toLong() }
        val latest = photoRepository.findLatestByAlbums(ids, visible)
            .groupBy { it.albumId }.mapValues { (_, photos) -> photos.first() }
        val chosenCovers = albums.mapNotNull { it.coverPhotoId }.takeIf { it.isNotEmpty() }
            ?.let { coverIds -> photoRepository.findAllById(coverIds).filter { it.status in visible }.associateBy { it.id } }
            ?: emptyMap()
        val memberIds = members.membersOf(ids)
        val people = userRepository.findAllById((albums.map { it.ownerId } + memberIds.values.flatten()).toSet())
            .associate { it.id to it.toSummary() }

        return albums.map { album ->
            val cover: Photo? = album.coverPhotoId?.let { chosenCovers[it] } ?: latest[album.id]
            AlbumResponse(
                id = album.id,
                title = album.title,
                description = album.description,
                coverPhotoUrl = cover?.let { storageService.publicUrl(it.thumbnailKey ?: it.storageKey) },
                photoCount = counts[album.id] ?: 0,
                createdAt = album.createdAt,
                colorFrom = album.colorFrom,
                colorTo = album.colorTo,
                owner = people[album.ownerId],
                members = memberIds[album.id].orEmpty().mapNotNull { people[it] },
            )
        }
    }
}
