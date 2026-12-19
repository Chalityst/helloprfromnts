package com.gallery.api.user

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Pattern
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.UUID

/** Usernames: 3–32 characters, lowercase letters, digits, '_' and '.' (input is lowercased first). */
const val USERNAME_PATTERN = "^[a-z0-9_.]{3,32}$"
const val USERNAME_RULE = "3–32 characters: letters, digits, '_' and '.'"
const val MIN_PASSWORD = 8

data class LoginRequest(
    @field:NotBlank val username: String,
    @field:NotBlank val password: String,
)

data class RefreshRequest(
    @field:NotBlank val refreshToken: String,
)

data class ChangePasswordRequest(
    @field:NotBlank val currentPassword: String,
    @field:NotBlank @field:Size(min = MIN_PASSWORD, max = 128) val newPassword: String,
)

data class AuthResponse(
    val accessToken: String,
    val refreshToken: String,
    val user: UserResponse,
)

/** The signed-in user's own account. */
data class UserResponse(
    val id: UUID,
    val username: String,
    val displayName: String,
    val role: Role,
    /** The password was set by an admin: the web app asks for a new one before anything else. */
    val mustChangePassword: Boolean,
)

fun User.toResponse() = UserResponse(id, username, displayName, role, mustChangePassword)

/** Public face of a photographer. */
data class UserSummary(
    val id: UUID,
    val username: String,
    val displayName: String,
)

fun User.toSummary() = UserSummary(id, username, displayName)

// ---- admin ------------------------------------------------------------------

data class CreateAccountRequest(
    @field:NotBlank @field:Size(max = 64) val username: String,
    @field:NotBlank @field:Size(min = 1, max = 255) val displayName: String,
    val role: Role = Role.PHOTOGRAPHER,
)

data class UpdateAccountRequest(
    @field:Size(min = 1, max = 255) val displayName: String? = null,
    val role: Role? = null,
    val disabled: Boolean? = null,
)

/** One account as the admin page shows it. */
data class AccountResponse(
    val id: UUID,
    val username: String,
    val displayName: String,
    val role: Role,
    val disabled: Boolean,
    val mustChangePassword: Boolean,
    val createdAt: Instant,
    val lastLoginAt: Instant?,
)

fun User.toAccount() = AccountResponse(id, username, displayName, role, disabled, mustChangePassword, createdAt, lastLoginAt)

/** A new or reset password, returned once: it isn't stored anywhere readable. */
data class AccountWithPassword(
    val account: AccountResponse,
    val password: String,
)

/** Lowercases and checks a username; throws 400 with the rule if it doesn't fit. */
fun normalizeUsername(raw: String): String {
    val name = raw.trim().lowercase()
    if (!Regex(USERNAME_PATTERN).matches(name)) {
        throw com.gallery.api.common.ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "Username must be $USERNAME_RULE")
    }
    return name
}
