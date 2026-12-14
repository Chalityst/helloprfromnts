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
    /** Largest photo accepted through a presigned upload; checked again on confirm. */
    val maxUploadBytes: Long = 30L * 1024 * 1024,
    /** provider=local: directory holding the files (relative to the API's working directory). */
    val localDir: String = "../.local/storage",
    /** provider=local: the API's own base URL, used in upload URLs it hands out. */
    val localApiBaseUrl: String = "http://localhost:8080",
)

@ConfigurationProperties(prefix = "app.face-service")
data class FaceServiceProperties(
    val baseUrl: String,
    val matchThreshold: Double,
    /** Selfies accepted per face search. */
    val maxSelfies: Int = 3,
    /** Face searches allowed per client IP per minute (0 disables the limit). */
    val searchesPerMinute: Int = 10,
)
