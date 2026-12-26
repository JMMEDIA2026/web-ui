-- 가져온 업체를 "필수 검토"로 보낼 때 이유를 적어 두는 열(상태 'review'는 열 없이도 쓸 수 있어요).
-- OSM 가져오기에서 이름이 이상하거나 업종과 안 맞는 업체를 "검토 대기"가 아니라 "필수 검토"로 보내고, 왜 그런지 보여 줍니다.
ALTER TABLE google_places ADD COLUMN flag TEXT NOT NULL DEFAULT '';
