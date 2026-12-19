package com.gallery.api.admin

import com.gallery.api.audit.AuditAction
import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.security.JwtService
import com.gallery.api.user.AccountResponse
import com.gallery.api.user.AccountWithPassword
import com.gallery.api.user.CreateAccountRequest
import com.gallery.api.user.PasswordGenerator
import com.gallery.api.user.Role
import com.gallery.api.user.UpdateAccountRequest
import com.gallery.api.user.User
import com.gallery.api.user.UserRepository
import com.gallery.api.user.normalizeUsername
import com.gallery.api.user.toAccount
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

/**
 * Account management for admins: there's no public sign-up, so this is how
 * accounts come to exist. New accounts and resets get a generated password,
 * returned once, which the user replaces at their next sign-in.
 *
 * Guard rails: an admin can't disable, demote or reset their own account here
 * (they'd lock themselves out; their own password is changed from the account
 * menu), and the last active admin can't be disabled or demoted.
 */
@Service
class AdminService(
    private val users: UserRepository,
    private val passwordEncoder: PasswordEncoder,
    private val audit: AuditService,
) {

    fun list(): List<AccountResponse> =
        users.findAll(Sort.by(Sort.Order.asc("createdAt"))).map { it.toAccount() }

    @Transactional
    fun create(adminId: UUID, request: CreateAccountRequest): AccountWithPassword {
        val username = normalizeUsername(request.username)
        if (users.existsByUsername(username)) throw ApiException(HttpStatus.CONFLICT, "The username “$username” is already taken")
        val password = PasswordGenerator.generate()
        val user = users.save(
            User(
                username = username,
                passwordHash = requireNotNull(passwordEncoder.encode(password)),
                displayName = request.displayName.trim(),
                role = request.role,
                mustChangePassword = true,
            )
        )
        val role = if (user.role == Role.ADMIN) "admin" else "photographer"
        audit.record(AuditAction.ACCOUNT_CREATED, "Created the $role account @${user.username}", targetId = user.id, actorId = adminId)
        return AccountWithPassword(user.toAccount(), password)
    }

    @Transactional
    fun resetPassword(adminId: UUID, userId: UUID): AccountWithPassword {
        if (userId == adminId) throw ApiException(HttpStatus.BAD_REQUEST, "Change your own password from the account menu")
        val user = find(userId)
        val password = PasswordGenerator.generate()
        user.passwordHash = requireNotNull(passwordEncoder.encode(password))
        user.mustChangePassword = true
        user.tokensValidAfter = JwtService.revokeBeforeNow() // signed out everywhere
        audit.record(AuditAction.PASSWORD_RESET, "Reset the password of @${user.username}", targetId = user.id, actorId = adminId)
        return AccountWithPassword(user.toAccount(), password)
    }

    @Transactional
    fun update(adminId: UUID, userId: UUID, request: UpdateAccountRequest): AccountResponse {
        val user = find(userId)
        val changes = mutableListOf<String>()

        request.displayName?.trim()?.takeIf { it.isNotEmpty() && it != user.displayName }?.let {
            changes += "name “${user.displayName}” → “$it”"
            user.displayName = it
        }
        request.role?.takeIf { it != user.role }?.let { role ->
            if (userId == adminId) throw ApiException(HttpStatus.BAD_REQUEST, "You can't change your own role")
            if (user.role == Role.ADMIN && !user.disabled) requireAnotherActiveAdmin()
            changes += if (role == Role.ADMIN) "made admin" else "made photographer"
            user.role = role
        }
        request.disabled?.takeIf { it != user.disabled }?.let { disable ->
            if (userId == adminId) throw ApiException(HttpStatus.BAD_REQUEST, "You can't disable your own account")
            if (disable && user.role == Role.ADMIN) requireAnotherActiveAdmin()
            if (disable) user.tokensValidAfter = JwtService.revokeBeforeNow()
            changes += if (disable) "disabled" else "enabled"
            user.disabled = disable
        }

        if (changes.isNotEmpty()) {
            audit.record(AuditAction.ACCOUNT_UPDATED, "Updated @${user.username}: ${changes.joinToString(", ")}", targetId = user.id, actorId = adminId)
        }
        return user.toAccount()
    }

    private fun requireAnotherActiveAdmin() {
        if (users.countByRoleAndDisabledFalse(Role.ADMIN) <= 1) {
            throw ApiException(HttpStatus.CONFLICT, "This is the last active admin. Make another account admin first.")
        }
    }

    private fun find(userId: UUID): User =
        users.findById(userId).orElseThrow { ApiException(HttpStatus.NOT_FOUND, "Account not found") }
}
