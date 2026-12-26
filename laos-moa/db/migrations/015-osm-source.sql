-- OpenStreetMap(OSM)에서 가져온 업체를 구글 업체와 같은 표(google_places)에 담습니다.
-- source: 가져온 곳 (google = 구글 지도, osm = OpenStreetMap). 기존 행은 모두 google 로 둡니다.
-- hours : 영업시간 원문(OSM의 opening_hours). 구글 업체는 비워 둡니다.
-- 운영 DB에는 배포 "전에" 한 번만 적용하세요. (docs/OPERATIONS.md)
ALTER TABLE google_places ADD COLUMN source TEXT NOT NULL DEFAULT 'google';
ALTER TABLE google_places ADD COLUMN hours TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_google_places_source ON google_places (source, status);
