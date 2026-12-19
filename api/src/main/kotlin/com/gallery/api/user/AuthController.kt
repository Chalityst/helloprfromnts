package com.gallery.api.user

import com.gallery.api.security.CurrentUser
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val authService: AuthService,
    private val userRepository: UserRepository,
) {

    @PostMapping("/login")
    fun login(@Valid @RequestBody request: LoginRequest): ResponseEntity<AuthResponse> =
        ResponseEntity.ok(authService.login(request))

    /** Exchanges a refresh token for a fresh access + refresh token pair. */
    @PostMapping("/refresh")
    fun refresh(@Valid @RequestBody request: RefreshRequest): ResponseEntity<AuthResponse> =
        ResponseEntity.ok(authService.refresh(request))

    @GetMapping("/me")
    fun me(): ResponseEntity<UserResponse> {
        val user = userRepository.findById(CurrentUser.get().id).orElseThrow()
        return ResponseEntity.ok(user.toResponse())
    }

    /** Signed in: change your own password (also clears "must change password"). */
    @PostMapping("/password")
    fun changePassword(@Valid @RequestBody request: ChangePasswordRequest): ResponseEntity<AuthResponse> =
        ResponseEntity.ok(authService.changePassword(CurrentUser.get().id, request))
}
