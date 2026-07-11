package com.gallery.api.face

import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("/api/search")
class FaceSearchController(private val faceSearchService: FaceSearchService) {

    // Public: guests can search without an account.
    @PostMapping("/face", consumes = ["multipart/form-data"])
    fun searchByFace(@RequestParam("selfies") selfies: List<MultipartFile>): FaceSearchResponse =
        faceSearchService.searchByFace(selfies)
}
