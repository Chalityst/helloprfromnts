package com.gallery.api.security

import com.gallery.api.user.Role
import org.springframework.security.core.context.SecurityContextHolder
import java.util.UUID

data class AuthenticatedUser(val id: UUID, val username: String, val role: Role)

object CurrentUser {
    fun get(): AuthenticatedUser =
        SecurityContextHolder.getContext().authentication?.principal as? AuthenticatedUser
            ?: throw IllegalStateException("No authenticated user in security context")
}
