package com.gallery.api

import com.gallery.api.config.FaceServiceProperties
import com.gallery.api.config.JwtProperties
import com.gallery.api.config.StorageProperties
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.boot.runApplication

@SpringBootApplication
@EnableConfigurationProperties(JwtProperties::class, StorageProperties::class, FaceServiceProperties::class)
class ApiApplication

fun main(args: Array<String>) {
    runApplication<ApiApplication>(*args)
}
