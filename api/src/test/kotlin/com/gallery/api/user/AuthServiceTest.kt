package com.gallery.api.user

import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.config.JwtProperties
import com.gallery.api.security.JwtService
import org.junit.jupiter.api.Test
import org.mockito.Mockito.mock
import org.mockito.Mockito.never
import org.mockito.Mockito.verify
import org.mockito.Mockito.`when`
import org.springframework.http.HttpStatus
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import java.util.Optional
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNull

class AuthServiceTest {

    private val jwt = JwtService(JwtProperties("test-secret-test-secret-test-secret-32b", 30, 30))
    private val encoder = BCryptPasswordEncoder(4)
    private val users: UserRepository = mock(UserRepository::class.java)
    private val audit: AuditService = mock(AuditService::class.java)
    private val service = AuthService(users, encoder, jwt, audit)

    private fun user(email: String, username: String, password: String = "password123") =
        User(email = email, username = username, passwordHash = encoder.encode(password)!!, displayName = "Test")

    @Test
    fun `refresh token is not accepted as an access token, and vice versa`() {
        val alice = user("alice@example.com", "alice")
        val access = jwt.generateAccessToken(alice.id, alice.email)
        val refresh = jwt.generateRefreshToken(alice.id)

        assertEquals(alice.id, jwt.parseAccessToken(access))
        assertNull(jwt.parseAccessToken(refresh))
        assertEquals(alice.id, jwt.parseRefreshToken(refresh))
        assertNull(jwt.parseRefreshToken(access))
    }

    @Test
    fun `refresh issues new tokens for a refresh token and rejects an access token`() {
        val alice = user("alice@example.com", "alice")
        `when`(users.findById(alice.id)).thenReturn(Optional.of(alice))

        val result = service.refresh(RefreshRequest(jwt.generateRefreshToken(alice.id)))
        assertEquals(alice.id, jwt.parseAccessToken(result.accessToken))

        val ex = assertFailsWith<ApiException> {
            service.refresh(RefreshRequest(jwt.generateAccessToken(alice.id, alice.email)))
        }
        assertEquals(HttpStatus.UNAUTHORIZED, ex.status)
    }

    @Test
    fun `email login resolves the email owner even if a legacy username equals that email`() {
        val victim = user("victim@example.com", "victim")
        `when`(users.findByEmailIgnoreCase("Victim@Example.com")).thenReturn(Optional.of(victim))

        val result = service.login(LoginRequest("Victim@Example.com", "password123"))

        assertEquals(victim.id, result.user.id)
        verify(users, never()).findByUsername("Victim@Example.com")
    }

    @Test
    fun `identifier without at-sign only looks up usernames`() {
        val bob = user("bob@example.com", "bob")
        `when`(users.findByUsername("bob")).thenReturn(Optional.of(bob))

        assertEquals(bob.id, service.login(LoginRequest("bob", "password123")).user.id)
        verify(users, never()).findByEmailIgnoreCase("bob")
    }

    @Test
    fun `register stores the email lowercased`() {
        `when`(users.existsByEmailIgnoreCase("new@example.com")).thenReturn(false)
        `when`(users.existsByUsername("newbie")).thenReturn(false)

        val result = service.register(RegisterRequest(" New@Example.COM ", "newbie", "password123", "New"))

        assertEquals("new@example.com", result.user.email)
    }
}
