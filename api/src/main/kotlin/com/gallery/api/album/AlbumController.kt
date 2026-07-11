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

    @PutMapping("/{albumId}")
    fun update(@PathVariable albumId: UUID, @Valid @RequestBody request: UpdateAlbumRequest): AlbumResponse {
        CurrentUser.get() // any signed-in user may edit
        return albumService.update(albumId, request)
    }

    @DeleteMapping("/{albumId}")
    fun delete(@PathVariable albumId: UUID): ResponseEntity<Void> {
        CurrentUser.get() // any signed-in user may delete
        albumService.delete(albumId)
        return ResponseEntity.noContent().build()
    }
}
