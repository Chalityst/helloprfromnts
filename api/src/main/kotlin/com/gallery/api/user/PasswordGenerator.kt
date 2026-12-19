package com.gallery.api.user

import java.security.SecureRandom

/**
 * Temporary passwords an admin hands out: 12 random characters in three groups
 * ("k7mp-x3rq-9fwd"), from an alphabet without look-alikes (0/O, 1/l/I), so
 * they're easy to read out or type. ~66 bits of randomness.
 */
object PasswordGenerator {
    private const val ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    private val random = SecureRandom()

    fun generate(): String =
        (0 until 3).joinToString("-") { (0 until 4).map { ALPHABET[random.nextInt(ALPHABET.length)] }.joinToString("") }
}
