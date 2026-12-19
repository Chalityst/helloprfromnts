package com.gallery.api.user

import com.gallery.api.audit.AuditAction
import com.gallery.api.audit.AuditService
import com.gallery.api.common.ApiException
import com.gallery.api.security.JwtService
import org.springframework.http.HttpStatus
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.util.UUID

/**
 * Sign-in for username-only accounts. There's no public sign-up: accounts are
 * created by an admin (AdminService) with a generated password, which the user
 * replaces at their first sign-in.
 */
@Service
class AuthService(
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder,
    private val jwtService: JwtService,
    private val audit: AuditService,
) {

    @Transactional
    fun login(request: LoginRequest): AuthResponse {
        val typed = request.username.trim()
        val user = userRepository.findByUsername(typed.lowercase()).orElse(null)

        if (user == null || !passwordEncoder.matches(request.password, user.passwordHash)) {
            // Tied to the account when the name matches one, so its owner sees the attempt.
            audit.recordAlone(
                AuditAction.LOGIN_FAILED,
                if (user != null) "Failed sign-in: wrong password" else "Failed sign-in: no such account",
                targetId = user?.id,
                actorId = null,
                actorName = typed.take(255),
            )
            throw ApiException(HttpStatus.UNAUTHORIZED, "Wrong username or password")
        }
        // Only said after the right password, so it doesn't reveal which accounts exist.
        if (user.disabled) {
            audit.recordAlone(AuditAction.LOGIN_FAILED, "Sign-in refused: account disabled", targetId = user.id, actorId = null, actorName = typed.take(255))
            throw ApiException(HttpStatus.FORBIDDEN, "This account is disabled. Ask your administrator.")
        }
        user.lastLoginAt = Instant.now()
        audit.record(AuditAction.LOGIN, "Signed in", targetId = user.id, actorId = user.id, actorName = user.displayName)
        return issueTokens(user)
    }

    @Transactional
    fun refresh(request: RefreshRequest): AuthResponse {
        val invalid = ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired refresh token")
        val claims = jwtService.parseRefreshToken(request.refreshToken) ?: throw invalid
        val user = userRepository.findById(claims.userId).orElseThrow { invalid }
        // Disabled since, or signed out everywhere by a password change / reset.
        if (!user.acceptsTokenIssuedAt(claims.issuedAt)) throw invalid
        return issueTokens(user)
    }

    /** The user's own password. Signs out their other sessions; returns fresh tokens for this one. */
    @Transactional
    fun changePassword(userId: UUID, request: ChangePasswordRequest): AuthResponse {
        val user = userRepository.findById(userId).orElseThrow { ApiException(HttpStatus.UNAUTHORIZED, "Not signed in") }
        if (!passwordEncoder.matches(request.currentPassword, user.passwordHash)) {
            throw ApiException(HttpStatus.BAD_REQUEST, "Current password is wrong")
        }
        if (request.newPassword == request.currentPassword) {
            throw ApiException(HttpStatus.BAD_REQUEST, "Choose a password different from the current one")
        }
        user.passwordHash = requireNotNull(passwordEncoder.encode(request.newPassword))
        user.mustChangePassword = false
        user.tokensValidAfter = JwtService.revokeBeforeNow()
        audit.record(AuditAction.PASSWORD_CHANGED, "Changed their password", targetId = user.id, actorId = user.id, actorName = user.displayName)
        return issueTokens(user)
    }

    private fun issueTokens(user: User): AuthResponse =
        AuthResponse(
            accessToken = jwtService.generateAccessToken(user.id),
            refreshToken = jwtService.generateRefreshToken(user.id),
            user = user.toResponse(),
        )
}
