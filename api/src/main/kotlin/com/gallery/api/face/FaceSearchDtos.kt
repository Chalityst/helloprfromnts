package com.gallery.api.face

import java.util.UUID

data class FaceSearchResult(
    val photoId: UUID,
    val albumId: UUID,
    val photoUrl: String,
    val confidence: Double,
)

data class FaceSearchResponse(
    val results: List<FaceSearchResult>,
    /** e.g. "blurry", "extreme_angle", "mask_suspected" — quality issues detected on the selfie(s) used for this search. */
    val queryWarnings: List<String>,
)
