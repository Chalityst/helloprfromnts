package com.gallery.api.security

import com.gallery.api.config.JwtProperties
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.stereotype.Service
import java.time.Instant
import java.time.temporal.ChronoUnit
import java.util.UUID
import javax.crypto.SecretKey

/** What a valid token says: whose it is and when it was issued (whole seconds, as JWT stores it). */
data class TokenClaims(val userId: UUID, val issuedAt: Instant)

@Service
class JwtService(private val props: JwtProperties) {

    private val key: SecretKey = Keys.hmacShaKeyFor(props.secret.toByteArray())

    fun generateAccessToken(userId: UUID): String = generate(userId, ACCESS, props.accessTokenTtlMinutes, ChronoUnit.MINUTES)

    fun generateRefreshToken(userId: UUID): String = generate(userId, REFRESH, props.refreshTokenTtlDays, ChronoUnit.DAYS)

    private fun generate(userId: UUID, type: String, ttl: Long, unit: ChronoUnit): String {
        val now = Instant.now()
        return Jwts.builder()
            .subject(userId.toString())
            .claim(TYPE_CLAIM, type)
            .issuedAt(java.util.Date.from(now))
            .expiration(java.util.Date.from(now.plus(ttl, unit)))
            .signWith(key)
            .compact()
    }

    /** A valid, unexpired *access* token's claims; null for anything else (including refresh tokens). */
    fun parseAccessToken(token: String): TokenClaims? = parse(token, ACCESS)

    /** A valid, unexpired *refresh* token's claims; null for anything else. */
    fun parseRefreshToken(token: String): TokenClaims? = parse(token, REFRESH)

    private fun parse(token: String, expectedType: String): TokenClaims? =
        runCatching {
            val claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).payload
            if (claims[TYPE_CLAIM] != expectedType) return null
            TokenClaims(UUID.fromString(claims.subject), claims.issuedAt.toInstant())
        }.getOrNull()

    companion object {
        private const val TYPE_CLAIM = "type"
        private const val ACCESS = "access"
        private const val REFRESH = "refresh"

        /**
         * The cut-off to store when signing a user out everywhere. JWT issue
         * times are whole seconds, so it's rounded down: tokens issued right
         * after (e.g. by the same password change) must still be accepted.
         */
        fun revokeBeforeNow(): Instant = Instant.now().truncatedTo(ChronoUnit.SECONDS)
    }
}
