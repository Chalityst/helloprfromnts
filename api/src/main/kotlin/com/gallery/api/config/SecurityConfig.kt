package com.gallery.api.config

import com.gallery.api.security.JwtAuthFilter
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.HttpMethod
import org.springframework.http.HttpStatus
import org.springframework.security.web.authentication.HttpStatusEntryPoint
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter
import org.springframework.web.cors.CorsConfiguration
import org.springframework.web.cors.UrlBasedCorsConfigurationSource

@Configuration
@EnableWebSecurity
class SecurityConfig(private val jwtAuthFilter: JwtAuthFilter) {

    @Bean
    fun passwordEncoder(): PasswordEncoder = BCryptPasswordEncoder()

    @Bean
    fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
        http
            .cors { it.configurationSource(corsConfigurationSource()) }
            .csrf { it.disable() }
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }
            // Missing/expired token -> 401 (not Spring's default 403), so clients know to refresh.
            .exceptionHandling { it.authenticationEntryPoint(HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)) }
            .authorizeHttpRequests { auth ->
                auth
                    .requestMatchers("/api/auth/login", "/api/auth/refresh", "/actuator/health").permitAll()
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    // Spring forwards unhandled errors here; without this a 500 reaches the client as an empty 401.
                    .requestMatchers("/error").permitAll()
                    // Shared public gallery: anyone can browse albums/photos and search by face.
                    // Changing anything requires a signed-in account, and the album owner or team (AlbumAccess).
                    .requestMatchers(HttpMethod.GET, "/api/albums/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/photos/**").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/search/face").permitAll()
                    // Visitor counters behind the dashboard statistics (deduplicated per visitor).
                    .requestMatchers(HttpMethod.POST, "/api/albums/*/views", "/api/photos/*/downloads").permitAll()
                    // Local storage (app.storage.provider=local): uploads are authorized by the
                    // signed URL the API issued; photo files are public, like the S3 bucket.
                    .requestMatchers(HttpMethod.PUT, "/api/storage/upload/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/files/**").permitAll()
                    .anyRequest().authenticated()
            }
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter::class.java)

        return http.build()
    }

    private fun corsConfigurationSource(): UrlBasedCorsConfigurationSource {
        val config = CorsConfiguration().apply {
            allowedOriginPatterns = listOf("http://localhost:*")
            allowedMethods = listOf("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
            allowedHeaders = listOf("*")
            allowCredentials = true
        }
        val source = UrlBasedCorsConfigurationSource()
        source.registerCorsConfiguration("/**", config)
        return source
    }
}
