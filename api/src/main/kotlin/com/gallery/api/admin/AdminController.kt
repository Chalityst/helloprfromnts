package com.gallery.api.admin

import com.gallery.api.security.CurrentUser
import com.gallery.api.user.AccountResponse
import com.gallery.api.user.AccountWithPassword
import com.gallery.api.user.CreateAccountRequest
import com.gallery.api.user.UpdateAccountRequest
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

/** Admins only: SecurityConfig requires ROLE_ADMIN for everything under /api/admin. */
@RestController
@RequestMapping("/api/admin/users")
class AdminController(private val admin: AdminService) {

    @GetMapping
    fun list(): List<AccountResponse> = admin.list()

    /** Creates an account with a generated password, returned once. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(@Valid @RequestBody request: CreateAccountRequest): AccountWithPassword =
        admin.create(CurrentUser.get().id, request)

    /** New generated password (returned once); signs the account out everywhere. */
    @PostMapping("/{userId}/reset-password")
    fun resetPassword(@PathVariable userId: UUID): AccountWithPassword =
        admin.resetPassword(CurrentUser.get().id, userId)

    /** Display name, role, or disabled. */
    @PatchMapping("/{userId}")
    fun update(@PathVariable userId: UUID, @Valid @RequestBody request: UpdateAccountRequest): AccountResponse =
        admin.update(CurrentUser.get().id, userId, request)
}
