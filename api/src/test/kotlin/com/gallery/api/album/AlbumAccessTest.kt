package com.gallery.api.album

import com.gallery.api.audit.AuditAction
import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.team.AlbumMemberRepository
import org.junit.jupiter.api.Test
import org.mockito.Mockito.mock
import org.mockito.Mockito.verify
import org.mockito.Mockito.verifyNoInteractions
import org.mockito.Mockito.verifyNoMoreInteractions
import org.mockito.Mockito.`when`
import org.springframework.http.HttpStatus
import java.util.Optional
import java.util.UUID
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class AlbumAccessTest {

    private val albums: AlbumRepository = mock(AlbumRepository::class.java)
    private val members: AlbumMemberRepository = mock(AlbumMemberRepository::class.java)
    private val audit: AuditService = mock(AuditService::class.java)
    private val access = AlbumAccess(albums, members, audit)

    private val owner = UUID.randomUUID()
    private val member = UUID.randomUUID()
    private val stranger = UUID.randomUUID()
    private val album = Album(ownerId = owner, title = "Sports Day")

    init {
        `when`(albums.findById(album.id)).thenReturn(Optional.of(album))
        `when`(members.isMember(album.id, member)).thenReturn(true)
        `when`(members.isMember(album.id, stranger)).thenReturn(false)
    }

    @Test
    fun `owner may do everything`() {
        assertEquals(album, access.requireOwner(album.id, owner, "edit it"))
        assertEquals(album, access.requireContributor(album.id, owner, "upload to it"))
        verifyNoInteractions(audit)
    }

    @Test
    fun `team member may upload but not manage the album`() {
        assertEquals(album, access.requireContributor(album.id, member, "upload to it"))
        val ex = assertFailsWith<ApiException> { access.requireOwner(album.id, member, "delete it") }
        assertEquals(HttpStatus.FORBIDDEN, ex.status)
    }

    @Test
    fun `stranger is refused, and the refusal is audited outside the caller's transaction`() {
        val ex = assertFailsWith<ApiException> { access.requireContributor(album.id, stranger, "upload to it") }
        assertEquals(HttpStatus.FORBIDDEN, ex.status)
        verify(audit).recordAlone(AuditAction.ACCESS_DENIED, "Refused on “Sports Day”: only the album's owner and team can upload to it", album.id, null, stranger, null)
        verifyNoMoreInteractions(audit)
    }

    @Test
    fun `missing album is a 404, not a 403`() {
        val missing = UUID.randomUUID()
        `when`(albums.findById(missing)).thenReturn(Optional.empty())
        val ex = assertFailsWith<ApiException> { access.requireOwner(missing, owner, "edit it") }
        assertEquals(HttpStatus.NOT_FOUND, ex.status)
    }
}
