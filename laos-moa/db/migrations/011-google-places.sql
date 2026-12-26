-- 구글 지도(Places API)에서 가져온 업체. 직접 등록한 업체(businesses)와 섞이지 않게 따로 둡니다.
-- 평점 개수·후기 본문은 저장하지 않고(후기는 보는 순간 구글에서 불러옴), 목록에 필요한 최소 정보만 둡니다.
-- 구글 정책상 place_id 외의 값은 오래 두지 말고 주기적으로 갱신해야 해서 fetched_at 을 같이 기록합니다.
-- 설정(API 키 등)은 기존 settings 테이블의 'google_config' 키(JSON)에 저장합니다.
CREATE TABLE IF NOT EXISTS google_places (
  id TEXT PRIMARY KEY,                       -- 주소용 ID ('g-' + place_id 해시 앞부분)
  place_id TEXT NOT NULL UNIQUE,             -- 구글 장소 ID
  name TEXT NOT NULL,
  category TEXT NOT NULL,                    -- 라자 분류 키 (food, massage …)
  area TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  lat REAL,
  lng REAL,
  phone TEXT NOT NULL DEFAULT '',
  maps_url TEXT NOT NULL DEFAULT '',
  rating REAL,
  rating_count INTEGER,
  status TEXT NOT NULL DEFAULT 'pending',    -- pending(검토 대기) / approved(공개) / hidden(숨김)
  query TEXT NOT NULL DEFAULT '',            -- 어떤 검색으로 찾았는지
  fetched_at TEXT NOT NULL,                  -- 구글에서 마지막으로 받아 온 시각
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_google_places_status ON google_places (status, category);
