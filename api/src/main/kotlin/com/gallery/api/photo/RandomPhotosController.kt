package com.gallery.api.photo

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/photos")
class RandomPhotosController(private val photoService: PhotoService) {

    // Public: powers the home page's random-photo slideshow.
    @GetMapping("/random")
    fun random(@RequestParam(defaultValue = "12") limit: Int): List<PhotoResponse> =
        photoService.randomPhotos(limit)
}
