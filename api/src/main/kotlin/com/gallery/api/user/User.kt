package com.gallery.api.user

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

enum class Role { ADMIN, PHOTOGRAPHER }

@Entity
@Table(name = "users")
class User(
    @Id
    var id: UUID = UUID.randomUUID(),

    /** Lowercase; the account's only identifier. */
    @Column(nullable = false, unique = true)
    var username: String,

    @Column(name = "password_hash", nullable = false)
    var passwordHash: String,

    @Column(name = "display_name", nullable = false)
    var displayName: String,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var role: Role = Role.PHOTOGRAPHER,

    /** Can't sign in; existing sessions stop working. */
    @Column(nullable = false)
    var disabled: Boolean = false,

    /** The password was set by an admin: the user picks their own at the next sign-in. */
    @Column(name = "must_change_password", nullable = false)
    var mustChangePassword: Boolean = false,

    /** Tokens issued before this are rejected (signed out everywhere). */
    @Column(name = "tokens_valid_after")
    var tokensValidAfter: Instant? = null,

    @Column(name = "last_login_at")
    var lastLoginAt: Instant? = null,

    @Column(name = "created_at", nullable = false)
    var createdAt: Instant = Instant.now(),
) {
    /** Whether a token issued at [issuedAt] still counts for this account. */
    fun acceptsTokenIssuedAt(issuedAt: Instant): Boolean =
        !disabled && (tokensValidAfter == null || !issuedAt.isBefore(tokensValidAfter))
}
