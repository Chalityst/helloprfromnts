package com.gallery.api.security

import org.springframework.security.core.context.SecurityContextHolder
import java.util.UUID

data class AuthenticatedUser(val id: UUID, val email: String)

object CurrentUser {
    fun get(): AuthenticatedUser =
        SecurityContextHolder.getContext().authentication?.principal as? AuthenticatedUser
            ?: throw IllegalStateException("No authenticated user in security context")
}
