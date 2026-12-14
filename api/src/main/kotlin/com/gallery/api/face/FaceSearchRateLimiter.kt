package com.gallery.api.face

import com.gallery.api.common.ApiException
import com.gallery.api.config.FaceServiceProperties
import org.slf4j.LoggerFactory
import org.springframework.data.redis.core.StringRedisTemplate
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Component
import java.time.Duration

/**
 * Fixed one-minute window per client IP, kept in Redis so it holds across API
 * instances. Face search is public and each selfie costs seconds of CPU in the
 * face service, so this is what stops one client from saturating it.
 *
 * Fails open: if Redis is unreachable the search is allowed (and logged) rather
 * than taking face search down with it.
 */
@Component
class FaceSearchRateLimiter(
    private val redis: StringRedisTemplate,
    private val props: FaceServiceProperties,
) {
    private val log = LoggerFactory.getLogger(javaClass)

    fun check(clientIp: String) {
        val limit = props.searchesPerMinute
        if (limit <= 0) return

        val window = System.currentTimeMillis() / 60_000
        val key = "ratelimit:face-search:$clientIp:$window"
        val count = try {
            redis.opsForValue().increment(key)?.also { if (it == 1L) redis.expire(key, Duration.ofSeconds(90)) }
        } catch (ex: Exception) {
            log.warn("Face search rate limit skipped: Redis unavailable ({})", ex.message)
            return
        } ?: return

        if (count > limit) {
            throw ApiException(HttpStatus.TOO_MANY_REQUESTS, "Too many face searches; try again in a minute")
        }
    }
}
