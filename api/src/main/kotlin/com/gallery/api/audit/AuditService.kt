package com.gallery.api.audit

import com.gallery.api.common.currentClientIp
import com.gallery.api.common.currentUserOrNull
import com.gallery.api.user.UserRepository
import org.slf4j.LoggerFactory
import jakarta.persistence.EntityManager
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Service
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.TransactionDefinition
import org.springframework.transaction.support.TransactionSynchronizationManager
import org.springframework.transaction.support.TransactionTemplate
import java.util.UUID

/** What happened, for the audit log. Stored by name. */
enum class AuditAction {
    ACCOUNT_CREATED,
    LOGIN,
    LOGIN_FAILED,
    ALBUM_CREATED,
    ALBUM_UPDATED,
    ALBUM_DELETED,
    MEMBER_ADDED,
    MEMBER_REMOVED,
    PHOTO_UPLOADED,
    PHOTO_DELETED,
    ACCESS_DENIED,
    ACCOUNT_UPDATED,
    PASSWORD_RESET,
    PASSWORD_CHANGED,
}

/**
 * Writes the audit log.
 *
 * [record] joins the caller's transaction, so an action that rolls back leaves
 * no audit row claiming it happened. [recordAlone] commits on its own, for
 * events about something that did *not* happen (a failed login, a refused
 * request), whose caller is about to throw and roll back.
 */
@Service
class AuditService(
    private val jdbc: JdbcClient,
    private val userRepository: UserRepository,
    private val entityManager: EntityManager,
    transactionManager: PlatformTransactionManager,
) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val independent = TransactionTemplate(transactionManager).apply {
        propagationBehavior = TransactionDefinition.PROPAGATION_REQUIRES_NEW
    }

    /**
     * @param actorId who did it; defaults to the signed-in user.
     * @param albumId the album the event belongs to, so its owner and members see it.
     * @param targetId the user, photo or album acted on.
     */
    fun record(
        action: AuditAction,
        summary: String,
        albumId: UUID? = null,
        targetId: UUID? = null,
        actorId: UUID? = currentUserOrNull()?.id,
        actorName: String? = null,
    ) {
        // The insert goes through JDBC, which can't see rows Hibernate hasn't flushed yet (a user or
        // album saved a moment ago in this transaction): flush first so the foreign keys hold.
        if (TransactionSynchronizationManager.isActualTransactionActive()) entityManager.flush()
        val name = actorName ?: actorId?.let { id -> userRepository.findById(id).map { it.displayName }.orElse(null) }
        jdbc.sql(
            """
            insert into audit_events (actor_id, actor_name, action, album_id, album_owner_id, target_id, summary, ip)
            values (:actorId, :actorName, :action, :albumId,
                    (select owner_id from albums where id = :albumId), :targetId, :summary, :ip)
            """.trimIndent()
        )
            .param("actorId", actorId)
            .param("actorName", name?.take(255))
            .param("action", action.name)
            .param("albumId", albumId)
            .param("targetId", targetId)
            .param("summary", summary)
            .param("ip", currentClientIp()?.take(64))
            .update()
    }

    /** Like [record], but committed independently of (and surviving a rollback of) the caller's transaction. */
    fun recordAlone(
        action: AuditAction,
        summary: String,
        albumId: UUID? = null,
        targetId: UUID? = null,
        actorId: UUID? = currentUserOrNull()?.id,
        actorName: String? = null,
    ) {
        try {
            independent.executeWithoutResult { record(action, summary, albumId, targetId, actorId, actorName) }
        } catch (ex: Exception) {
            // Never let a logging failure turn into a different error for the client.
            log.warn("Could not write audit event {}: {}", action, ex.message)
        }
    }
}
