package com.gallery.api.audit

import com.gallery.api.security.CurrentUser
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import java.sql.ResultSet
import java.time.Instant
import java.util.UUID

data class AuditEventResponse(
    val id: Long,
    val action: String,
    val summary: String,
    val actorId: UUID?,
    val actorName: String?,
    val albumId: UUID?,
    val targetId: UUID?,
    /** Only shown on events by or about the requesting user. */
    val ip: String?,
    val createdAt: Instant,
)

data class AuditPage(
    val events: List<AuditEventResponse>,
    /** Pass as `before` for the next (older) page; null when there is none. */
    val nextBefore: Long?,
)

@RestController
@RequestMapping("/api/audit")
class AuditController(private val jdbc: JdbcClient) {

    /**
     * The signed-in user's audit log, newest first: what they did, what was
     * done to their account (e.g. failed logins), and everything on the albums
     * they own or are a member of.
     */
    @GetMapping
    fun list(
        @RequestParam(required = false) before: Long?,
        @RequestParam(defaultValue = "50") limit: Int,
        @RequestParam(required = false) albumId: UUID?,
    ): AuditPage {
        val me = CurrentUser.get().id
        val size = limit.coerceIn(1, 200)
        val rows = jdbc.sql(
            """
            select e.* from audit_events e
            where (e.actor_id = :me
                   or e.target_id = :me
                   or e.album_owner_id = :me
                   or e.album_id in (select album_id from album_members where user_id = :me))
              and (cast(:before as bigint) is null or e.id < :before)
              and (cast(:albumId as uuid) is null or e.album_id = :albumId)
            order by e.id desc
            limit :limit
            """.trimIndent()
        )
            .param("me", me)
            .param("before", before)
            .param("albumId", albumId)
            .param("limit", size + 1)
            .query { rs, _ -> rs.toEvent(me) }
            .list()
        val page = rows.take(size)
        return AuditPage(page, if (rows.size > size) page.last().id else null)
    }

    private fun ResultSet.toEvent(me: UUID): AuditEventResponse {
        val actorId = getObject("actor_id", UUID::class.java)
        val targetId = getObject("target_id", UUID::class.java)
        return AuditEventResponse(
            id = getLong("id"),
            action = getString("action"),
            summary = getString("summary"),
            actorId = actorId,
            actorName = getString("actor_name"),
            albumId = getObject("album_id", UUID::class.java),
            targetId = targetId,
            ip = getString("ip").takeIf { actorId == me || targetId == me },
            createdAt = getTimestamp("created_at").toInstant(),
        )
    }
}
