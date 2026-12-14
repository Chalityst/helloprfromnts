package com.gallery.api.security

import com.gallery.api.config.JwtProperties
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.stereotype.Service
import java.time.Instant
import java.time.temporal.ChronoUnit
import java.util.UUID
import javax.crypto.SecretKey

@Service
class JwtService(private val props: JwtProperties) {

    private val key: SecretKey = Keys.hmacShaKeyFor(props.secret.toByteArray())

    fun generateAccessToken(userId: UUID, email: String): String {
        val now = Instant.now()
        return Jwts.builder()
            .subject(userId.toString())
            .claim("email", email)
            .claim(TYPE_CLAIM, ACCESS)
            .issuedAt(java.util.Date.from(now))
            .expiration(java.util.Date.from(now.plus(props.accessTokenTtlMinutes, ChronoUnit.MINUTES)))
            .signWith(key)
            .compact()
    }

    fun generateRefreshToken(userId: UUID): String {
        val now = Instant.now()
        return Jwts.builder()
            .subject(userId.toString())
            .claim(TYPE_CLAIM, REFRESH)
            .issuedAt(java.util.Date.from(now))
            .expiration(java.util.Date.from(now.plus(props.refreshTokenTtlDays, ChronoUnit.DAYS)))
            .signWith(key)
            .compact()
    }

    /** User ID from a valid, unexpired *access* token; null for anything else (including refresh tokens). */
    fun parseAccessToken(token: String): UUID? = parseUserId(token, ACCESS)

    /** User ID from a valid, unexpired *refresh* token; null for anything else. */
    fun parseRefreshToken(token: String): UUID? = parseUserId(token, REFRESH)

    private fun parseUserId(token: String, expectedType: String): UUID? =
        runCatching {
            val claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).payload
            if (claims[TYPE_CLAIM] != expectedType) return null
            UUID.fromString(claims.subject)
        }.getOrNull()

    private companion object {
        const val TYPE_CLAIM = "type"
        const val ACCESS = "access"
        const val REFRESH = "refresh"
    }
}
