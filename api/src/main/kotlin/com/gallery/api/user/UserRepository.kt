package com.gallery.api.user

import org.springframework.data.jpa.repository.JpaRepository
import java.util.Optional
import java.util.UUID

interface UserRepository : JpaRepository<User, UUID> {
    fun findByEmailIgnoreCase(email: String): Optional<User>
    fun findByUsername(username: String): Optional<User>
    fun existsByEmailIgnoreCase(email: String): Boolean
    fun existsByUsername(username: String): Boolean
}
