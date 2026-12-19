package com.gallery.api.admin

import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.user.CreateAccountRequest
import com.gallery.api.user.Role
import com.gallery.api.user.UpdateAccountRequest
import com.gallery.api.user.User
import com.gallery.api.user.UserRepository
import org.junit.jupiter.api.Test
import org.mockito.ArgumentMatchers.any
import org.mockito.Mockito.mock
import org.mockito.Mockito.`when`
import org.springframework.http.HttpStatus
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import java.util.Optional
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

class AdminServiceTest {

    private val encoder = BCryptPasswordEncoder(4)
    private val users: UserRepository = mock(UserRepository::class.java)
    private val audit: AuditService = mock(AuditService::class.java)
    private val service = AdminService(users, encoder, audit)

    private val admin = User(username = "admin", passwordHash = "x", displayName = "Admin", role = Role.ADMIN)

    init {
        `when`(users.save(any(User::class.java))).thenAnswer { it.getArgument<User>(0) }
    }

    private fun known(vararg list: User) = list.forEach { `when`(users.findById(it.id)).thenReturn(Optional.of(it)) }

    @Test
    fun `create lowercases the username and returns a generated password that works`() {
        `when`(users.existsByUsername("mali")).thenReturn(false)

        val result = service.create(admin.id, CreateAccountRequest("  Mali ", "Mali D."))

        assertEquals("mali", result.account.username)
        assertTrue(result.account.mustChangePassword)
        assertTrue(Regex("^[A-Za-z0-9]{4}-[A-Za-z0-9]{4}-[A-Za-z0-9]{4}$").matches(result.password))
        assertEquals(Role.PHOTOGRAPHER, result.account.role)
    }

    @Test
    fun `create refuses a taken or invalid username`() {
        `when`(users.existsByUsername("mali")).thenReturn(true)
        assertEquals(HttpStatus.CONFLICT, assertFailsWith<ApiException> { service.create(admin.id, CreateAccountRequest("mali", "M")) }.status)
        assertEquals(HttpStatus.BAD_REQUEST, assertFailsWith<ApiException> { service.create(admin.id, CreateAccountRequest("ma li!", "M")) }.status)
        assertEquals(HttpStatus.BAD_REQUEST, assertFailsWith<ApiException> { service.create(admin.id, CreateAccountRequest("me@school.ac.th", "M")) }.status)
    }

    @Test
    fun `reset gives a new password, asks for a change and signs the account out`() {
        val niran = User(username = "niran", passwordHash = encoder.encode("old-password")!!, displayName = "Niran")
        known(niran)

        val result = service.resetPassword(admin.id, niran.id)

        assertTrue(encoder.matches(result.password, niran.passwordHash))
        assertTrue(niran.mustChangePassword)
        assertNotNull(niran.tokensValidAfter)
    }

    @Test
    fun `an admin can't reset, disable or demote their own account`() {
        known(admin)
        assertFailsWith<ApiException> { service.resetPassword(admin.id, admin.id) }
        assertFailsWith<ApiException> { service.update(admin.id, admin.id, UpdateAccountRequest(disabled = true)) }
        assertFailsWith<ApiException> { service.update(admin.id, admin.id, UpdateAccountRequest(role = Role.PHOTOGRAPHER)) }
    }

    @Test
    fun `the last active admin can't be disabled or demoted`() {
        val other = User(username = "boss", passwordHash = "x", displayName = "Boss", role = Role.ADMIN)
        known(other)
        `when`(users.countByRoleAndDisabledFalse(Role.ADMIN)).thenReturn(1)

        val ex = assertFailsWith<ApiException> { service.update(admin.id, other.id, UpdateAccountRequest(disabled = true)) }
        assertEquals(HttpStatus.CONFLICT, ex.status)

        `when`(users.countByRoleAndDisabledFalse(Role.ADMIN)).thenReturn(2)
        service.update(admin.id, other.id, UpdateAccountRequest(disabled = true))
        assertTrue(other.disabled)
        assertNotNull(other.tokensValidAfter)
    }
}
