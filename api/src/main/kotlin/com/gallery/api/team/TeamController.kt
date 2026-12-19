package com.gallery.api.team

import com.gallery.api.security.CurrentUser
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.time.Instant
import java.util.UUID

data class PhotographerResponse(
    val id: UUID,
    val username: String,
    val displayName: String,
    val joinedAt: Instant,
    /** Albums they created. */
    val ownedAlbums: Long,
    /** Albums they were added to as a team member. */
    val memberAlbums: Long,
    /** Pictures they uploaded that are visible in the gallery. */
    val photos: Long,
    val isMe: Boolean,
)

@RestController
@RequestMapping("/api/users")
class TeamController(private val jdbc: JdbcClient) {

    /** Signed in: every active account, for the team screen and the album team picker. */
    @GetMapping
    fun list(): List<PhotographerResponse> {
        val me = CurrentUser.get().id
        return jdbc.sql(
            """
            select u.id, u.username, u.display_name, u.created_at,
                   (select count(*) from albums a where a.owner_id = u.id) as owned,
                   (select count(*) from album_members m where m.user_id = u.id) as member,
                   (select count(*) from photos p where p.owner_id = u.id and p.status in ('UPLOADED','PROCESSING','READY')) as photos
            from users u
            where not u.disabled
            order by u.display_name, u.username
            """.trimIndent()
        ).query { rs, _ ->
            val id = rs.getObject("id", UUID::class.java)
            PhotographerResponse(
                id = id,
                username = rs.getString("username"),
                displayName = rs.getString("display_name"),
                joinedAt = rs.getTimestamp("created_at").toInstant(),
                ownedAlbums = rs.getLong("owned"),
                memberAlbums = rs.getLong("member"),
                photos = rs.getLong("photos"),
                isMe = id == me,
            )
        }.list()
    }
}
