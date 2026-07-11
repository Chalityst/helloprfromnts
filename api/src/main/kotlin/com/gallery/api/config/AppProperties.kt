package com.gallery.api.config

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties(prefix = "app.jwt")
data class JwtProperties(
    val secret: String,
    val accessTokenTtlMinutes: Long,
    val refreshTokenTtlDays: Long,
)

@ConfigurationProperties(prefix = "app.storage")
data class StorageProperties(
    val provider: String,
    val bucket: String,
    val region: String,
    val endpoint: String,
    val accessKey: String,
    val secretKey: String,
    val publicBaseUrl: String,
)

@ConfigurationProperties(prefix = "app.face-service")
data class FaceServiceProperties(
    val baseUrl: String,
    val matchThreshold: Double,
)
