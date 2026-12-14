package com.gallery.api.album

import com.gallery.api.security.CurrentUser
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
@RequestMapping("/api/albums")
class AlbumController(private val albumService: AlbumService) {

    @GetMapping
    fun list(): List<AlbumResponse> = albumService.list()

    @GetMapping("/{albumId}")
    fun get(@PathVariable albumId: UUID): AlbumResponse = albumService.get(albumId)

    @PostMapping
    fun create(@Valid @RequestBody request: CreateAlbumRequest): ResponseEntity<AlbumResponse> =
        ResponseEntity.ok(albumService.create(CurrentUser.get().id, request))

    /** Owner only. */
    @PutMapping("/{albumId}")
    fun update(@PathVariable albumId: UUID, @Valid @RequestBody request: UpdateAlbumRequest): AlbumResponse =
        albumService.update(CurrentUser.get().id, albumId, request)

    /** Owner only. */
    @DeleteMapping("/{albumId}")
    fun delete(@PathVariable albumId: UUID): ResponseEntity<Void> {
        albumService.delete(CurrentUser.get().id, albumId)
        return ResponseEntity.noContent().build()
    }

    /** Owner only: add a photographer to the album's team. */
    @PostMapping("/{albumId}/members")
    fun addMember(@PathVariable albumId: UUID, @Valid @RequestBody request: AddMemberRequest): AlbumResponse =
        albumService.addMember(CurrentUser.get().id, albumId, request.userId!!)

    /** Owner, or the member themself (leaving the team). */
    @DeleteMapping("/{albumId}/members/{userId}")
    fun removeMember(@PathVariable albumId: UUID, @PathVariable userId: UUID): AlbumResponse =
        albumService.removeMember(CurrentUser.get().id, albumId, userId)
}
