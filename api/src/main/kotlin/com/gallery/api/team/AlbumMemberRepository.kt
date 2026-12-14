package com.gallery.api.team

import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Repository
import java.util.UUID

@Repository
class AlbumMemberRepository(private val jdbc: JdbcClient) {

    fun isMember(albumId: UUID, userId: UUID): Boolean =
        jdbc.sql("select exists(select 1 from album_members where album_id = :a and user_id = :u)")
            .param("a", albumId).param("u", userId)
            .query(Boolean::class.java).single()

    /** Member user ids per album, oldest member first. */
    fun membersOf(albumIds: Collection<UUID>): Map<UUID, List<UUID>> {
        if (albumIds.isEmpty()) return emptyMap()
        return jdbc.sql("select album_id, user_id from album_members where album_id in (:ids) order by added_at")
            .param("ids", albumIds)
            .query { rs, _ -> rs.getObject("album_id", UUID::class.java) to rs.getObject("user_id", UUID::class.java) }
            .list()
            .groupBy({ it.first }, { it.second })
    }

    /** @return false if they were already a member. */
    fun add(albumId: UUID, userId: UUID, addedBy: UUID): Boolean =
        jdbc.sql(
            """
            insert into album_members (album_id, user_id, added_by) values (:a, :u, :by)
            on conflict do nothing
            """.trimIndent()
        ).param("a", albumId).param("u", userId).param("by", addedBy).update() == 1

    /** @return false if they weren't a member. */
    fun remove(albumId: UUID, userId: UUID): Boolean =
        jdbc.sql("delete from album_members where album_id = :a and user_id = :u")
            .param("a", albumId).param("u", userId).update() == 1
}
