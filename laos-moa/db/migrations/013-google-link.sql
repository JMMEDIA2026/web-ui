-- 구글 업체를 우리가 등록한 업체(businesses)와 연결합니다. 연결하면 그 업체에 구글 평점·후기(와 사진이 없을 때 구글 사진)가 붙고,
-- 구글 업체가 따로 한 번 더 나오지 않습니다. 빈 값이면 연결 안 함.
ALTER TABLE google_places ADD COLUMN business_id TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_google_places_business ON google_places (business_id);
