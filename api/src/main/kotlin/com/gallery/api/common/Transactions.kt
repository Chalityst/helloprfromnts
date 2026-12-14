package com.gallery.api.common

import org.springframework.transaction.support.TransactionSynchronization
import org.springframework.transaction.support.TransactionSynchronizationManager

/**
 * Runs [action] once the current transaction commits (never if it rolls back).
 * Used for side effects outside the database — deleting stored files, starting
 * async work — so they never act on changes that didn't happen.
 */
fun runAfterCommit(action: () -> Unit) {
    TransactionSynchronizationManager.registerSynchronization(object : TransactionSynchronization {
        override fun afterCommit() = action()
    })
}
