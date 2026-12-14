package com.gallery.api.stats

import com.gallery.api.security.CurrentUser
import jakarta.servlet.http.HttpServletRequest
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
class StatsController(private val stats: StatsService) {

    /** Public: the gallery calls this when a visitor opens an album. */
    @PostMapping("/api/albums/{albumId}/views")
    fun albumViewed(@PathVariable albumId: UUID, request: HttpServletRequest): ResponseEntity<Void> {
        stats.recordAlbumView(albumId, request.remoteAddr)
        return ResponseEntity.noContent().build()
    }

    /** Public: the gallery calls this when a visitor downloads a photo. */
    @PostMapping("/api/photos/{photoId}/downloads")
    fun photoDownloaded(@PathVariable photoId: UUID, request: HttpServletRequest): ResponseEntity<Void> {
        stats.recordPhotoDownload(photoId, request.remoteAddr)
        return ResponseEntity.noContent().build()
    }

    /** Signed in: numbers for the albums the user owns or is on the team of. */
    @GetMapping("/api/stats/overview")
    fun overview(): StatsOverview = stats.overview(CurrentUser.get().id)

    /** Public like the album itself. */
    @GetMapping("/api/albums/{albumId}/stats")
    fun album(@PathVariable albumId: UUID): AlbumStats = stats.album(albumId)
}
