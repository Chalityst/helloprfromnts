package com.gallery.api.admin

import com.gallery.api.user.Role
import com.gallery.api.user.User
import com.gallery.api.user.UserRepository
import com.gallery.api.user.normalizeUsername
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component

/**
 * There's no public sign-up, so a fresh database needs a first admin. When no
 * admin exists and APP_BOOTSTRAP_ADMIN_PASSWORD is set, this creates one
 * (username from APP_BOOTSTRAP_ADMIN_USERNAME, default "admin"), who must pick
 * a new password at first sign-in. With an admin already present it does nothing.
 */
@Component
class BootstrapAdmin(
    private val users: UserRepository,
    private val passwordEncoder: PasswordEncoder,
    @param:Value("\${app.bootstrap-admin.username:admin}") private val username: String,
    @param:Value("\${app.bootstrap-admin.password:}") private val password: String,
) : ApplicationRunner {
    private val log = LoggerFactory.getLogger(javaClass)

    override fun run(args: ApplicationArguments) {
        if (users.existsByRole(Role.ADMIN)) return
        if (password.isBlank()) {
            log.warn("No admin account exists. Set APP_BOOTSTRAP_ADMIN_PASSWORD (and optionally APP_BOOTSTRAP_ADMIN_USERNAME) and restart to create one.")
            return
        }
        val name = normalizeUsername(username)
        if (users.existsByUsername(name)) {
            log.warn("Can't create the bootstrap admin: the username \"{}\" is taken by a non-admin account.", name)
            return
        }
        users.save(User(username = name, passwordHash = requireNotNull(passwordEncoder.encode(password)), displayName = "Administrator", role = Role.ADMIN, mustChangePassword = true))
        log.info("Created the admin account \"{}\" from APP_BOOTSTRAP_ADMIN_PASSWORD; it must choose a new password at first sign-in.", name)
    }
}
