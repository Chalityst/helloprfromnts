package com.gallery.api.common

import org.springframework.http.HttpStatus

class ApiException(val status: HttpStatus, message: String) : RuntimeException(message)
