package com.gallery.api.user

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
) {

    @Transactional
    fun register(request: RegisterRequest): AuthResponse {
        if (userRepository.existsByEmail(request.email)) {
            throw ApiException(HttpStatus.CONFLICT, "An account with this email already exists")
        }
        if (userRepository.existsByUsername(request.username)) {
            throw ApiException(HttpStatus.CONFLICT, "This username is already taken")
        }
        val user = User(
            email = request.email,
            username = request.username,
            passwordHash = passwordEncoder.encode(request.password),
            displayName = request.displayName,
        )
        userRepository.save(user)
        return issueTokens(user)
    }

    fun login(request: LoginRequest): AuthResponse {
        val identifier = request.identifier.trim()
        // Usernames may contain '@', so the identifier cannot be routed by shape.
        // Username takes precedence, then email.
        val user = userRepository.findByUsername(identifier)
            .or { userRepository.findByEmail(identifier) }
            .orElseThrow { ApiException(HttpStatus.UNAUTHORIZED, "Invalid username/email or password") }

        if (!passwordEncoder.matches(request.password, user.passwordHash)) {
            throw ApiException(HttpStatus.UNAUTHORIZED, "Invalid username/email or password")
        }
        return issueTokens(user)
    }

    private fun issueTokens(user: User): AuthResponse =
        AuthResponse(
            accessToken = jwtService.generateAccessToken(user.id, user.email),
            refreshToken = jwtService.generateRefreshToken(user.id),
            user = user.toResponse(),
        )
}
