package com.gallery.api.user

import org.springframework.data.jpa.repository.JpaRepository
import java.util.Optional
import java.util.UUID

interface UserRepository : JpaRepository<User, UUID> {
    /** Usernames are stored lowercase; pass a lowercased name. */
    fun findByUsername(username: String): Optional<User>
    fun existsByUsername(username: String): Boolean
    fun existsByRole(role: Role): Boolean
    fun countByRoleAndDisabledFalse(role: Role): Long
}
