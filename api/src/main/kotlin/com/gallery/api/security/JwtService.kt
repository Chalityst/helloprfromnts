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
            .claim("type", "access")
            .issuedAt(java.util.Date.from(now))
            .expiration(java.util.Date.from(now.plus(props.accessTokenTtlMinutes, ChronoUnit.MINUTES)))
            .signWith(key)
            .compact()
    }

    fun generateRefreshToken(userId: UUID): String {
        val now = Instant.now()
        return Jwts.builder()
            .subject(userId.toString())
            .claim("type", "refresh")
            .issuedAt(java.util.Date.from(now))
            .expiration(java.util.Date.from(now.plus(props.refreshTokenTtlDays, ChronoUnit.DAYS)))
            .signWith(key)
            .compact()
    }

    fun parseUserId(token: String): UUID? =
        runCatching {
            val claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).payload
            UUID.fromString(claims.subject)
        }.getOrNull()
}
