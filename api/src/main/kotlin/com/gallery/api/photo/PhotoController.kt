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

    /** Album owner and team. */
    @PostMapping("/presign")
    fun presign(
        @PathVariable albumId: UUID,
        @Valid @RequestBody request: PresignUploadRequest,
    ): PresignUploadResponse = photoService.presignUpload(CurrentUser.get().id, albumId, request)

    /** The photographer who presigned the upload. */
    @PostMapping("/{photoId}/confirm")
    fun confirm(@PathVariable albumId: UUID, @PathVariable photoId: UUID): PhotoResponse =
        photoService.confirmUpload(CurrentUser.get().id, albumId, photoId)

    /** Album owner and team. */
    @DeleteMapping("/{photoId}")
    fun delete(@PathVariable albumId: UUID, @PathVariable photoId: UUID): ResponseEntity<Void> {
        photoService.delete(CurrentUser.get().id, albumId, photoId)
        return ResponseEntity.noContent().build()
    }
}
