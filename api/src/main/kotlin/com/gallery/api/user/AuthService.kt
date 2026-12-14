package com.gallery.api.user

import com.gallery.api.audit.AuditAction
import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.security.JwtService
import org.springframework.http.HttpStatus
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class AuthService(
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder,
    private val jwtService: JwtService,
    private val audit: AuditService,
) {

    @Transactional
    fun register(request: RegisterRequest): AuthResponse {
        // Emails are stored lowercase and compared case-insensitively.
        val email = request.email.trim().lowercase()
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException(HttpStatus.CONFLICT, "An account with this email already exists")
        }
        if (userRepository.existsByUsername(request.username)) {
            throw ApiException(HttpStatus.CONFLICT, "This username is already taken")
        }
        val user = User(
            email = email,
            username = request.username,
            // Spring Security 7 marks encode() nullable; it only returns null for null input.
            passwordHash = requireNotNull(passwordEncoder.encode(request.password)),
            displayName = request.displayName,
        )
        userRepository.save(user)
        audit.record(AuditAction.ACCOUNT_CREATED, "Created the account @${user.username}", targetId = user.id, actorId = user.id, actorName = user.displayName)
        return issueTokens(user)
    }

    fun login(request: LoginRequest): AuthResponse {
        val identifier = request.identifier.trim()
        // New usernames can't contain '@', so an identifier with '@' is an email first.
        // The username fallback only exists for accounts registered before that rule.
        val user = if ('@' in identifier) {
            userRepository.findByEmailIgnoreCase(identifier).or { userRepository.findByUsername(identifier) }
        } else {
            userRepository.findByUsername(identifier)
        }.orElse(null)

        if (user == null || !passwordEncoder.matches(request.password, user.passwordHash)) {
            // Tied to the account when the identifier names one, so its owner sees the attempt.
            audit.recordAlone(
                AuditAction.LOGIN_FAILED,
                if (user != null) "Failed login: wrong password" else "Failed login: no such account",
                targetId = user?.id,
                actorId = null,
                actorName = identifier.take(255),
            )
            throw invalidCredentials()
        }
        audit.record(AuditAction.LOGIN, "Logged in", targetId = user.id, actorId = user.id, actorName = user.displayName)
        return issueTokens(user)
    }

    fun refresh(request: RefreshRequest): AuthResponse {
        val userId = jwtService.parseRefreshToken(request.refreshToken)
            ?: throw ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired refresh token")
        val user = userRepository.findById(userId).orElseThrow {
            ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired refresh token")
        }
        return issueTokens(user)
    }

    private fun invalidCredentials() = ApiException(HttpStatus.UNAUTHORIZED, "Invalid username/email or password")

    private fun issueTokens(user: User): AuthResponse =
        AuthResponse(
            accessToken = jwtService.generateAccessToken(user.id, user.email),
            refreshToken = jwtService.generateRefreshToken(user.id),
            user = user.toResponse(),
        )
}
