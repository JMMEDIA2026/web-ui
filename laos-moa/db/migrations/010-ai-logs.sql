-- AI 호출 기록. 질문·답변 내용은 저장하지 않고, 기능·결과·응답 시간 같은 운영 정보만 남깁니다.
-- AI 설정은 기존 settings 테이블의 'ai_config' 키(JSON)에 저장합니다.
CREATE TABLE IF NOT EXISTS ai_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  feature TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT '',
  ok INTEGER NOT NULL DEFAULT 0,
  ms INTEGER NOT NULL DEFAULT 0,
  in_chars INTEGER NOT NULL DEFAULT 0,
  out_chars INTEGER NOT NULL DEFAULT 0,
  error TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ai_logs_created ON ai_logs (created_at);
