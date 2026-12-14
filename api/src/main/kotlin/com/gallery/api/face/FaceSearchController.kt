package com.gallery.api.face

import com.gallery.api.stats.StatsService
import jakarta.servlet.http.HttpServletRequest
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("/api/search")
class FaceSearchController(
    private val faceSearchService: FaceSearchService,
    private val rateLimiter: FaceSearchRateLimiter,
    private val stats: StatsService,
) {

    // Public: guests can search without an account. Rate-limited per client IP.
    // Behind a reverse proxy, enable server.forward-headers-strategy so remoteAddr is the real client.
    @PostMapping("/face", consumes = ["multipart/form-data"])
    fun searchByFace(
        @RequestParam("selfies") selfies: List<MultipartFile>,
        request: HttpServletRequest,
    ): FaceSearchResponse {
        rateLimiter.check(request.remoteAddr)
        return faceSearchService.searchByFace(selfies).also { stats.recordFaceSearch() }
    }
}
