package com.gallery.api.common

import com.gallery.api.security.AuthenticatedUser
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.web.context.request.RequestContextHolder
import org.springframework.web.context.request.ServletRequestAttributes

/** Remote address of the HTTP request being handled, or null outside a request (async work, tests). */
fun currentClientIp(): String? =
    (RequestContextHolder.getRequestAttributes() as? ServletRequestAttributes)?.request?.remoteAddr

/** The signed-in user, or null for guests (public endpoints still see a valid token's user). */
fun currentUserOrNull(): AuthenticatedUser? =
    SecurityContextHolder.getContext().authentication?.principal as? AuthenticatedUser
