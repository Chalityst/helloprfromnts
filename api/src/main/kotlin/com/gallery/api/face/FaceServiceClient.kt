package com.gallery.api.face

import com.fasterxml.jackson.annotation.JsonProperty
import com.gallery.api.config.FaceServiceProperties
import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.http.client.SimpleClientHttpRequestFactory
import org.springframework.stereotype.Component
import org.springframework.util.LinkedMultiValueMap
import org.springframework.util.MultiValueMap
import org.springframework.web.client.RestClient
import org.springframework.web.multipart.MultipartFile

data class FaceQuality(
    @JsonProperty("blur_score") val blurScore: Float,
    @JsonProperty("is_blurry") val isBlurry: Boolean,
    @JsonProperty("yaw_ratio") val yawRatio: Float,
    @JsonProperty("is_extreme_angle") val isExtremeAngle: Boolean,
    @JsonProperty("mask_suspected") val maskSuspected: Boolean,
)

data class DetectedFace(
    val bbox: List<Float>, // [x, y, width, height], normalized 0..1
    val embedding: List<Float>, // 512-d
    @JsonProperty("detection_score") val detectionScore: Float,
    val quality: FaceQuality,
)

data class EmbedResponse(val faces: List<DetectedFace>)

/**
 * Talks to the Python face-service (InsightFace/ONNX Runtime, CPU-only).
 * Kept as a separate process because the ML ecosystem for face embeddings
 * is far more mature in Python than on the JVM.
 */
@Component
class FaceServiceClient(props: FaceServiceProperties) {

    private val restClient = RestClient.builder()
        .baseUrl(props.baseUrl)
        // buffalo_l is noticeably slower than buffalo_s on CPU, especially for
        // group photos with many faces, so this needs real headroom.
        .requestFactory(SimpleClientHttpRequestFactory().apply { setConnectTimeout(5_000); setReadTimeout(120_000) })
        .build()

    fun detectFaces(imageBytes: ByteArray, fileName: String): List<DetectedFace> {
        val body: MultiValueMap<String, Any> = LinkedMultiValueMap()
        body.add("file", object : org.springframework.core.io.ByteArrayResource(imageBytes) {
            override fun getFilename() = fileName
        })

        val response = restClient.post()
            .uri("/embed")
            .header(HttpHeaders.CONTENT_TYPE, MediaType.MULTIPART_FORM_DATA_VALUE)
            .body(body)
            .retrieve()
            .body(EmbedResponse::class.java)

        return response?.faces ?: emptyList()
    }

    fun detectFaces(file: MultipartFile): List<DetectedFace> =
        detectFaces(file.bytes, file.originalFilename ?: "upload.jpg")

    /** Renders a Figma-style refractive glass slab (chromatic aberration) onto the image; returns PNG bytes. */
    fun glassSlab(file: MultipartFile, x: Int, y: Int, width: Int, height: Int, radius: Double): ByteArray {
        val body: MultiValueMap<String, Any> = LinkedMultiValueMap()
        body.add("file", object : org.springframework.core.io.ByteArrayResource(file.bytes) {
            override fun getFilename() = file.originalFilename ?: "image.png"
        })

        return restClient.post()
            .uri("/effects/glass?x={x}&y={y}&width={w}&height={h}&radius={r}", x, y, width, height, radius)
            .header(HttpHeaders.CONTENT_TYPE, MediaType.MULTIPART_FORM_DATA_VALUE)
            .body(body)
            .retrieve()
            .body(ByteArray::class.java)
            ?: ByteArray(0)
    }
}
