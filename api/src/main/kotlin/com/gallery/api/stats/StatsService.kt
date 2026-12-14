package com.gallery.api.stats

import com.gallery.api.album.AlbumAccess
import com.gallery.api.common.ApiException
import com.gallery.api.photo.PhotoRepository
import com.gallery.api.photo.PhotoStatus
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.data.redis.core.StringRedisTemplate
import org.springframework.http.HttpStatus
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Service
import java.time.Duration
import java.time.LocalDate
import java.util.UUID

enum class StatKind { ALBUM_VIEW, PHOTO_DOWNLOAD, FACE_SEARCH }

data class DailyCount(val date: LocalDate, val count: Long)

/** One counter: the last 7 days, the 7 days before (for the % change), all time, and a daily series. */
data class SeriesStat(
    val last7Days: Long,
    val previous7Days: Long,
    val allTime: Long,
    /** The last [StatsService.SERIES_DAYS] days, oldest first, including days with no events. */
    val daily: List<DailyCount>,
)

data class StatsOverview(
    /** Albums the user owns or is on the team of; every number below covers only these. */
    val albums: Int,
    val photos: Long,
    /** Photos still waiting for face detection. */
    val processing: Long,
    val faces: Long,
    val views: SeriesStat,
    val downloads: SeriesStat,
    /** Face searches across the whole site: a search isn't tied to one album. */
    val faceSearches: SeriesStat,
    /** One row per album in scope, most viewed (last 7 days) first. */
    val perAlbum: List<AlbumRow>,
)

/** Per-album numbers for the dashboard's album table. */
data class AlbumRow(
    val albumId: UUID,
    val photos: Long,
    val processing: Long,
    val faces: Long,
    val views7Days: Long,
    val viewsAllTime: Long,
    val downloads7Days: Long,
    val downloadsAllTime: Long,
)

data class AlbumStats(
    val views: SeriesStat,
    val downloads: SeriesStat,
    val faces: Long,
)

/**
 * Usage counters. Album views and photo downloads are public endpoints, so each
 * visitor (client IP) counts once per album per [VIEW_WINDOW] and once per photo
 * per [DOWNLOAD_WINDOW]; the dedupe keys live in Redis and, like the face search
 * rate limit, fail open (count the event) if Redis is down.
 */
@Service
class StatsService(
    private val jdbc: JdbcClient,
    private val redis: StringRedisTemplate,
    private val access: AlbumAccess,
    private val photoRepository: PhotoRepository,
    /** Days are counted in this zone (the school's), not UTC. */
    @param:Value("\${app.stats.time-zone:Asia/Bangkok}") private val timeZone: String,
) {
    private val log = LoggerFactory.getLogger(javaClass)

    fun recordAlbumView(albumId: UUID, clientIp: String) {
        access.requireAlbum(albumId)
        if (firstTime("stats:view:$albumId:$clientIp", VIEW_WINDOW)) insert(StatKind.ALBUM_VIEW, albumId, null)
    }

    fun recordPhotoDownload(photoId: UUID, clientIp: String) {
        val photo = photoRepository.findById(photoId).orElse(null)?.takeIf { it.status == PhotoStatus.READY }
            ?: throw ApiException(HttpStatus.NOT_FOUND, "Photo not found")
        if (firstTime("stats:download:$photoId:$clientIp", DOWNLOAD_WINDOW)) insert(StatKind.PHOTO_DOWNLOAD, photo.albumId, photo.id)
    }

    fun recordFaceSearch() = insert(StatKind.FACE_SEARCH, null, null)

    fun overview(userId: UUID): StatsOverview {
        val albumIds = jdbc.sql(
            "select id from albums where owner_id = :me union select album_id from album_members where user_id = :me"
        ).param("me", userId).query(UUID::class.java).list().filterNotNull()

        val photos = countPhotos(albumIds, PhotoStatus.VISIBLE)
        val processing = countPhotos(albumIds, listOf(PhotoStatus.UPLOADED, PhotoStatus.PROCESSING))
        return StatsOverview(
            albums = albumIds.size,
            photos = photos,
            processing = processing,
            faces = countFaces(albumIds),
            views = series(StatKind.ALBUM_VIEW, albumIds),
            downloads = series(StatKind.PHOTO_DOWNLOAD, albumIds),
            faceSearches = series(StatKind.FACE_SEARCH, null),
            perAlbum = perAlbum(albumIds),
        )
    }

    private fun perAlbum(albumIds: List<UUID>): List<AlbumRow> {
        if (albumIds.isEmpty()) return emptyList()
        val day = "(s.created_at at time zone :tz)::date"
        val today = jdbc.sql("select (now() at time zone :tz)::date").param("tz", timeZone).query(LocalDate::class.java).single()
        return jdbc.sql(
            """
            select a.id,
              (select count(*) from photos p where p.album_id = a.id and p.status in (:visible)) as photos,
              (select count(*) from photos p where p.album_id = a.id and p.status in (:pending)) as processing,
              (select count(*) from face_embeddings f join photos p on p.id = f.photo_id where p.album_id = a.id) as faces,
              (select count(*) from stat_events s where s.album_id = a.id and s.kind = 'ALBUM_VIEW' and $day > :from) as v7,
              (select count(*) from stat_events s where s.album_id = a.id and s.kind = 'ALBUM_VIEW') as vall,
              (select count(*) from stat_events s where s.album_id = a.id and s.kind = 'PHOTO_DOWNLOAD' and $day > :from) as d7,
              (select count(*) from stat_events s where s.album_id = a.id and s.kind = 'PHOTO_DOWNLOAD') as dall
            from albums a where a.id in (:ids)
            order by v7 desc, vall desc, a.created_at desc
            """.trimIndent()
        ).param("ids", albumIds).param("tz", timeZone).param("from", today.minusDays(7))
            .param("visible", PhotoStatus.VISIBLE.map { it.name })
            .param("pending", listOf(PhotoStatus.UPLOADED, PhotoStatus.PROCESSING).map { it.name })
            .query { rs, _ ->
                AlbumRow(
                    rs.getObject("id", UUID::class.java), rs.getLong("photos"), rs.getLong("processing"), rs.getLong("faces"),
                    rs.getLong("v7"), rs.getLong("vall"), rs.getLong("d7"), rs.getLong("dall"),
                )
            }.list()
    }

    fun album(albumId: UUID): AlbumStats {
        access.requireAlbum(albumId)
        val ids = listOf(albumId)
        return AlbumStats(series(StatKind.ALBUM_VIEW, ids), series(StatKind.PHOTO_DOWNLOAD, ids), countFaces(ids))
    }

    /** True the first time this key is seen within [window]. */
    private fun firstTime(key: String, window: Duration): Boolean =
        try {
            redis.opsForValue().setIfAbsent(key, "1", window) ?: true
        } catch (ex: Exception) {
            log.warn("Stats dedupe skipped: Redis unavailable ({})", ex.message)
            true
        }

    private fun insert(kind: StatKind, albumId: UUID?, photoId: UUID?) {
        jdbc.sql("insert into stat_events (kind, album_id, photo_id) values (:kind, :album, :photo)")
            .param("kind", kind.name).param("album", albumId).param("photo", photoId)
            .update()
    }

    private fun countPhotos(albumIds: List<UUID>, statuses: Collection<PhotoStatus>): Long {
        if (albumIds.isEmpty()) return 0
        return jdbc.sql("select count(*) from photos where album_id in (:ids) and status in (:statuses)")
            .param("ids", albumIds).param("statuses", statuses.map { it.name })
            .query(Long::class.java).single()
    }

    private fun countFaces(albumIds: List<UUID>): Long {
        if (albumIds.isEmpty()) return 0
        return jdbc.sql(
            "select count(*) from face_embeddings f join photos p on p.id = f.photo_id where p.album_id in (:ids)"
        ).param("ids", albumIds).query(Long::class.java).single()
    }

    /** @param albumIds null = site-wide; empty = nothing in scope (all zeros). */
    private fun series(kind: StatKind, albumIds: List<UUID>?): SeriesStat {
        val today = jdbc.sql("select (now() at time zone :tz)::date").param("tz", timeZone)
            .query(LocalDate::class.java).single()
        val first = today.minusDays(SERIES_DAYS - 1)
        if (albumIds != null && albumIds.isEmpty()) {
            return SeriesStat(0, 0, 0, (0 until SERIES_DAYS).map { DailyCount(first.plusDays(it), 0) })
        }
        val scope = if (albumIds == null) "" else "and album_id in (:ids)"

        fun count(where: String, vararg params: Pair<String, Any>): Long {
            var spec = jdbc.sql("select count(*) from stat_events where kind = :kind $scope $where").param("kind", kind.name)
            if (albumIds != null) spec = spec.param("ids", albumIds)
            params.forEach { (k, v) -> spec = spec.param(k, v) }
            return spec.query(Long::class.java).single()
        }
        val day = "(created_at at time zone :tz)::date"

        var spec = jdbc.sql(
            """
            select $day as day, count(*) as n from stat_events
            where kind = :kind $scope and $day >= :first
            group by 1
            """.trimIndent()
        ).param("kind", kind.name).param("tz", timeZone).param("first", first)
        if (albumIds != null) spec = spec.param("ids", albumIds)
        val byDay = spec.query { rs, _ -> rs.getObject("day", LocalDate::class.java) to rs.getLong("n") }.list().toMap()

        return SeriesStat(
            last7Days = count("and $day > :from", "tz" to timeZone, "from" to today.minusDays(7)),
            previous7Days = count("and $day > :from and $day <= :to", "tz" to timeZone, "from" to today.minusDays(14), "to" to today.minusDays(7)),
            allTime = count(""),
            daily = (0 until SERIES_DAYS).map { first.plusDays(it).let { d -> DailyCount(d, byDay[d] ?: 0) } },
        )
    }

    companion object {
        const val SERIES_DAYS = 14L
        val VIEW_WINDOW: Duration = Duration.ofMinutes(30)
        val DOWNLOAD_WINDOW: Duration = Duration.ofMinutes(10)
    }
}
