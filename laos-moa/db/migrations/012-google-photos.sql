-- 구글에서 가져온 업체 사진. (구글 이용약관은 사진 저장을 허용하지 않지만, 운영자가 위험을 알고 저장하기로 결정했습니다.
-- 언제든 관리자 > 구글 업체에서 "구글 사진 모두 지우기"로 되돌릴 수 있게 따로 둡니다.)
ALTER TABLE google_places ADD COLUMN photos_at TEXT NOT NULL DEFAULT '';  -- 사진을 받아 본 시각(사진이 없는 업체도 기록, 빈 값이면 아직 안 받음)
CREATE TABLE IF NOT EXISTS google_photos (
  id TEXT PRIMARY KEY,                       -- 'gp-' + 사진 이름 해시
  place_id TEXT NOT NULL,                    -- google_places.id ('g-...')
  idx INTEGER NOT NULL DEFAULT 0,            -- 0이 대표 사진
  b64 TEXT NOT NULL,
  mime TEXT NOT NULL DEFAULT 'image/jpeg',
  author TEXT NOT NULL DEFAULT '',           -- 사진을 올린 구글 이용자(출처 표기용)
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_google_photos_place ON google_photos (place_id, idx);
