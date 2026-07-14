package com.gallery.api.face

import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("/api/effects")
class EffectsController(private val faceServiceClient: FaceServiceClient) {

    // Public: renders the Figma-style liquid-glass slab (refraction + chromatic
    // aberration) onto an uploaded image, server-side, pixel-identical to the design.
    @PostMapping("/glass", consumes = ["multipart/form-data"])
    fun glass(
        @RequestParam("image") image: MultipartFile,
        @RequestParam x: Int,
        @RequestParam y: Int,
        @RequestParam width: Int,
        @RequestParam height: Int,
        @RequestParam(defaultValue = "50") radius: Double,
    ): ResponseEntity<ByteArray> {
        val png = faceServiceClient.glassSlab(image, x, y, width, height, radius)
        return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG).body(png)
    }
}
