alter table face_embeddings
    add column detection_score real not null default 1.0,
    add column blur_score real not null default 0,
    add column is_blurry boolean not null default false,
    add column yaw_ratio real not null default 0,
    add column is_extreme_angle boolean not null default false,
    add column mask_suspected boolean not null default false;
