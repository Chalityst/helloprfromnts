package com.gallery.api.storage

import com.gallery.api.common.ApiException
import com.gallery.api.config.JwtProperties
import com.gallery.api.config.StorageProperties
import org.slf4j.LoggerFactory
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import java.io.InputStream
import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.StandardCopyOption
import java.security.MessageDigest
import java.time.Duration
import java.time.Instant
import java.util.HexFormat
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

/**
 * Stores photos as plain files on disk, for running without Docker/MinIO.
 *
 * Mirrors the S3 flow so clients don't change: [presignUpload] returns a
 * short-lived, HMAC-signed PUT URL on this API ([LocalStorageController]), and
 * files are served publicly under `app.storage.public-base-url` (`/files/...`).
 */
@Service
@ConditionalOnProperty(prefix = "app.storage", name = ["provider"], havingValue = "local")
class LocalStorageService(
    private val props: StorageProperties,
    jwtProperties: JwtProperties,
) : StorageService {
    private val log = LoggerFactory.getLogger(javaClass)

    val root: Path = Path.of(props.localDir).toAbsolutePath().normalize().also { Files.createDirectories(it) }

    // Derived from the JWT secret, so there is one secret to configure.
    private val signingKey = SecretKeySpec(
        MessageDigest.getInstance("SHA-256").digest("local-storage:${jwtProperties.secret}".toByteArray()),
        "HmacSHA256",
    )

    init {
        log.info("Local photo storage at {}", root)
    }

    override fun presignUpload(key: String, contentType: String): PresignedUpload {
        resolve(key) // validate now rather than at upload time
        val expires = Instant.now().plus(UPLOAD_URL_TTL).epochSecond
        val sig = sign(key, expires, contentType)
        val url = "${props.localApiBaseUrl.trimEnd('/')}/api/storage/upload/$key" +
            "?expires=$expires&type=${URLEncoder.encode(contentType, StandardCharsets.UTF_8)}&sig=$sig"
        return PresignedUpload(storageKey = key, uploadUrl = url)
    }

    override fun publicUrl(key: String): String = "${props.publicBaseUrl.trimEnd('/')}/$key"

    override fun getObjectBytes(key: String): ByteArray = Files.readAllBytes(existing(key))

    override fun objectSize(key: String): Long? = resolve(key).takeIf { Files.isRegularFile(it) }?.let { Files.size(it) }

    override fun delete(key: String) {
        Files.deleteIfExists(resolve(key))
    }

    /** Handles a PUT to a URL from [presignUpload]: checks signature, expiry, type and size, then stores the file. */
    fun receiveUpload(key: String, expires: Long, signedType: String, sig: String, requestType: String?, body: InputStream) {
        val expected = sign(key, expires, signedType)
        if (!MessageDigest.isEqual(expected.toByteArray(), sig.toByteArray())) {
            throw ApiException(HttpStatus.FORBIDDEN, "Invalid upload signature")
        }
        if (Instant.now().epochSecond > expires) throw ApiException(HttpStatus.FORBIDDEN, "Upload URL has expired")
        val actualType = requestType?.substringBefore(';')?.trim()?.lowercase()
        if (actualType != signedType) {
            throw ApiException(HttpStatus.BAD_REQUEST, "Content-Type must be $signedType")
        }

        val target = resolve(key)
        Files.createDirectories(target.parent)
        val temp = Files.createTempFile(target.parent, ".upload-", ".part")
        try {
            var total = 0L
            Files.newOutputStream(temp).use { out ->
                val buffer = ByteArray(64 * 1024)
                while (true) {
                    val n = body.read(buffer)
                    if (n < 0) break
                    total += n
                    if (total > props.maxUploadBytes) {
                        throw ApiException(HttpStatus.CONTENT_TOO_LARGE, "Upload is larger than the allowed size")
                    }
                    out.write(buffer, 0, n)
                }
            }
            Files.move(temp, target, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE)
        } finally {
            Files.deleteIfExists(temp)
        }
    }

    /** The file for a public download, or null if there is none. */
    fun fileForDownload(key: String): Path? =
        runCatching { resolve(key) }.getOrNull()?.takeIf { Files.isRegularFile(it) }

    private fun existing(key: String): Path =
        resolve(key).takeIf { Files.isRegularFile(it) } ?: throw NoSuchFileException(key)

    /** Maps a storage key to a path inside [root], refusing anything that could escape it. */
    private fun resolve(key: String): Path {
        if (!KEY_PATTERN.matches(key) || key.split('/').any { it == ".." || it == "." }) {
            throw ApiException(HttpStatus.BAD_REQUEST, "Invalid storage key")
        }
        val path = root.resolve(key).normalize()
        if (!path.startsWith(root)) throw ApiException(HttpStatus.BAD_REQUEST, "Invalid storage key")
        return path
    }

    private fun sign(key: String, expires: Long, contentType: String): String {
        val mac = Mac.getInstance("HmacSHA256").apply { init(signingKey) }
        return HexFormat.of().formatHex(mac.doFinal("$key\n$expires\n$contentType".toByteArray()))
    }

    class NoSuchFileException(key: String) : RuntimeException("No stored file for key $key")

    private companion object {
        val UPLOAD_URL_TTL: Duration = Duration.ofMinutes(15)
        val KEY_PATTERN = Regex("^[A-Za-z0-9][A-Za-z0-9/_.-]*$")
    }
}
