package com.gallery.api.photo

import com.gallery.api.security.CurrentUser
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
@RequestMapping("/api/albums/{albumId}/photos")
class PhotoController(private val photoService: PhotoService) {

    @GetMapping
    fun list(@PathVariable albumId: UUID): List<PhotoResponse> = photoService.listForAlbum(albumId)

    @PostMapping("/presign")
    fun presign(
        @PathVariable albumId: UUID,
        @Valid @RequestBody request: PresignUploadRequest,
    ): PresignUploadResponse = photoService.presignUpload(CurrentUser.get().id, albumId, request)

    @PostMapping("/{photoId}/confirm")
    fun confirm(@PathVariable albumId: UUID, @PathVariable photoId: UUID): PhotoResponse {
        CurrentUser.get() // any signed-in user may confirm
        return photoService.confirmUpload(photoId)
    }

    @DeleteMapping("/{photoId}")
    fun delete(@PathVariable albumId: UUID, @PathVariable photoId: UUID): ResponseEntity<Void> {
        CurrentUser.get() // any signed-in user may delete
        photoService.delete(photoId)
        return ResponseEntity.noContent().build()
    }
}
