package com.gallery.api.album

import com.gallery.api.audit.AuditAction
import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.team.AlbumMemberRepository
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Component
import java.util.UUID

/**
 * Who may change an album:
 * - its owner (the photographer who created it): everything, including editing,
 *   deleting it and managing its team;
 * - its members (photographers the owner added): uploading and deleting photos.
 * Browsing stays public.
 */
@Component
class AlbumAccess(
    private val albumRepository: AlbumRepository,
    private val members: AlbumMemberRepository,
    private val audit: AuditService,
) {
    fun requireAlbum(albumId: UUID): Album =
        albumRepository.findById(albumId).orElse(null)
            ?: throw ApiException(HttpStatus.NOT_FOUND, "Album not found")

    fun isOwnerOrMember(album: Album, userId: UUID): Boolean =
        album.ownerId == userId || members.isMember(album.id, userId)

    /** Owner only. */
    fun requireOwner(albumId: UUID, userId: UUID, what: String): Album {
        val album = requireAlbum(albumId)
        if (album.ownerId != userId) deny(album, userId, "Only the album's owner can $what")
        return album
    }

    /** Owner or member. */
    fun requireContributor(albumId: UUID, userId: UUID, what: String): Album {
        val album = requireAlbum(albumId)
        if (!isOwnerOrMember(album, userId)) deny(album, userId, "Only the album's owner and team can $what")
        return album
    }

    private fun deny(album: Album, userId: UUID, message: String): Nothing {
        audit.recordAlone(AuditAction.ACCESS_DENIED, "Refused on “${album.title}”: ${message.lowercase()}", album.id, actorId = userId)
        throw ApiException(HttpStatus.FORBIDDEN, message)
    }
}
