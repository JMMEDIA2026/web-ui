-- 커뮤니티 글에 운영진이 이미지를 붙일 수 있게 합니다. (R2 의 images/ 아래 경로, 예: community/laos-18-regions.webp)
-- 회원이 올리는 글은 항상 빈 값이고, 이미지는 운영진이 직접 올린 글에만 들어갑니다.
ALTER TABLE community_posts ADD COLUMN image TEXT NOT NULL DEFAULT '';
