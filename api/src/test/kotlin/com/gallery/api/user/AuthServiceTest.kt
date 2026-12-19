package com.gallery.api.user

import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.config.JwtProperties
import com.gallery.api.security.JwtService
import org.junit.jupiter.api.Test
import org.mockito.Mockito.mock
import org.mockito.Mockito.`when`
import org.springframework.http.HttpStatus
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import java.time.Instant
import java.util.Optional
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

class AuthServiceTest {

    private val jwt = JwtService(JwtProperties("test-secret-test-secret-test-secret-32b", 30, 30))
    private val encoder = BCryptPasswordEncoder(4)
    private val users: UserRepository = mock(UserRepository::class.java)
    private val audit: AuditService = mock(AuditService::class.java)
    private val service = AuthService(users, encoder, jwt, audit)

    private fun user(username: String, password: String = "password123") =
        User(username = username, passwordHash = encoder.encode(password)!!, displayName = "Test")

    @Test
    fun `refresh token is not accepted as an access token, and vice versa`() {
        val alice = user("alice")
        val access = jwt.generateAccessToken(alice.id)
        val refresh = jwt.generateRefreshToken(alice.id)

        assertEquals(alice.id, jwt.parseAccessToken(access)?.userId)
        assertNull(jwt.parseAccessToken(refresh))
        assertEquals(alice.id, jwt.parseRefreshToken(refresh)?.userId)
        assertNull(jwt.parseRefreshToken(access))
    }

    @Test
    fun `sign-in looks the username up lowercased and records the time`() {
        val bob = user("bob")
        `when`(users.findByUsername("bob")).thenReturn(Optional.of(bob))

        val result = service.login(LoginRequest("  Bob ", "password123"))

        assertEquals(bob.id, result.user.id)
        assertNotNull(bob.lastLoginAt)
    }

    @Test
    fun `wrong password and unknown user give the same answer`() {
        `when`(users.findByUsername("bob")).thenReturn(Optional.of(user("bob")))
        `when`(users.findByUsername("nobody")).thenReturn(Optional.empty())

        val wrong = assertFailsWith<ApiException> { service.login(LoginRequest("bob", "nope-nope")) }
        val unknown = assertFailsWith<ApiException> { service.login(LoginRequest("nobody", "password123")) }
        assertEquals(HttpStatus.UNAUTHORIZED, wrong.status)
        assertEquals(wrong.message, unknown.message)
    }

    @Test
    fun `a disabled account is refused only after the right password`() {
        val carol = user("carol").apply { disabled = true }
        `when`(users.findByUsername("carol")).thenReturn(Optional.of(carol))

        assertEquals(HttpStatus.UNAUTHORIZED, assertFailsWith<ApiException> { service.login(LoginRequest("carol", "wrong-pass")) }.status)
        assertEquals(HttpStatus.FORBIDDEN, assertFailsWith<ApiException> { service.login(LoginRequest("carol", "password123")) }.status)
    }

    @Test
    fun `refresh rejects access tokens, disabled accounts and tokens from before a sign-out`() {
        val alice = user("alice")
        `when`(users.findById(alice.id)).thenReturn(Optional.of(alice))
        val refresh = jwt.generateRefreshToken(alice.id)

        assertEquals(alice.id, jwt.parseAccessToken(service.refresh(RefreshRequest(refresh)).accessToken)?.userId)
        assertEquals(HttpStatus.UNAUTHORIZED, assertFailsWith<ApiException> { service.refresh(RefreshRequest(jwt.generateAccessToken(alice.id))) }.status)

        alice.tokensValidAfter = Instant.now().plusSeconds(5) // signed out everywhere after this token was issued
        assertFailsWith<ApiException> { service.refresh(RefreshRequest(refresh)) }

        alice.tokensValidAfter = null
        alice.disabled = true
        assertFailsWith<ApiException> { service.refresh(RefreshRequest(refresh)) }
    }

    @Test
    fun `changing the password clears the must-change flag and old sessions, but the new tokens work`() {
        val dave = user("dave", "temp-pass-1").apply { mustChangePassword = true }
        `when`(users.findById(dave.id)).thenReturn(Optional.of(dave))
        val oldRefresh = jwt.generateRefreshToken(dave.id)
        Thread.sleep(1100) // JWT issue times are whole seconds

        val result = service.changePassword(dave.id, ChangePasswordRequest("temp-pass-1", "my-own-password"))

        assertFalse(dave.mustChangePassword)
        assertTrue(encoder.matches("my-own-password", dave.passwordHash))
        assertFailsWith<ApiException> { service.refresh(RefreshRequest(oldRefresh)) }
        assertEquals(dave.id, jwt.parseAccessToken(service.refresh(RefreshRequest(result.refreshToken)).accessToken)?.userId)
    }

    @Test
    fun `changing the password needs the current one`() {
        val erin = user("erin")
        `when`(users.findById(erin.id)).thenReturn(Optional.of(erin))

        val ex = assertFailsWith<ApiException> { service.changePassword(erin.id, ChangePasswordRequest("not-it", "new-password-1")) }
        assertEquals(HttpStatus.BAD_REQUEST, ex.status)
    }
}
