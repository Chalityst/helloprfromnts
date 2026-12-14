package com.gallery.api.user

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Pattern
import jakarta.validation.constraints.Size
import java.util.UUID

data class RegisterRequest(
    @field:Email @field:NotBlank val email: String,
    // No '@': a username must never be mistakable for (or shadow) someone else's email at login.
    @field:NotBlank @field:Size(min = 3, max = 64) @field:Pattern(
        regexp = "^[a-zA-Z0-9_.]+$",
        message = "may only contain letters, digits, '_' and '.'",
    ) val username: String,
    @field:NotBlank @field:Size(min = 8, max = 128) val password: String,
    @field:NotBlank @field:Size(min = 1, max = 255) val displayName: String,
)

data class LoginRequest(
    /** Accepts either the account's username or email. */
    @field:NotBlank val identifier: String,
    @field:NotBlank val password: String,
)

data class RefreshRequest(
    @field:NotBlank val refreshToken: String,
)

data class AuthResponse(
    val accessToken: String,
    val refreshToken: String,
    val user: UserResponse,
)

data class UserResponse(
    val id: UUID,
    val email: String,
    val username: String,
    val displayName: String,
)

fun User.toResponse() = UserResponse(id, email, username, displayName)

/** Public face of a photographer: no email. */
data class UserSummary(
    val id: UUID,
    val username: String,
    val displayName: String,
)

fun User.toSummary() = UserSummary(id, username, displayName)
