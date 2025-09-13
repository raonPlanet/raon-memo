# Supabase 설정 가이드

## 1. Supabase 프로젝트 생성

1. [Supabase](https://supabase.com)에 접속하여 계정 생성/로그인
2. "New Project" 클릭
3. 프로젝트 이름: `raon-memo` (또는 원하는 이름)
4. 데이터베이스 비밀번호 설정
5. 리전 선택 (Asia Northeast - Seoul 권장)
6. "Create new project" 클릭

## 2. 데이터베이스 테이블 생성

Supabase 대시보드의 SQL Editor에서 다음 SQL을 실행하세요:

```sql
-- transactions 테이블 생성
CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) DEFAULT NULL,
  date date NOT NULL DEFAULT now(),
  item text NOT NULL,
  amount numeric NOT NULL,
  type text CHECK (type IN ('지출','수입')) DEFAULT '지출',
  tags text[] DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now()
);

-- RLS (Row Level Security) 활성화
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- 기존 정책 삭제 (있다면)
DROP POLICY IF EXISTS "Users can view own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can update own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can delete own transactions" ON transactions;
DROP POLICY IF EXISTS "Allow all operations for anonymous users" ON transactions;

-- 인증 없이 모든 사용자가 데이터를 조회/삽입할 수 있도록 정책 설정 (개발용)
CREATE POLICY "Allow all operations for anonymous users" ON transactions
  FOR ALL USING (true) WITH CHECK (true);

-- 또는 인증된 사용자만 사용하려면 아래 정책들을 사용하세요:
-- CREATE POLICY "Users can view own transactions" ON transactions
--   FOR SELECT USING (auth.uid() = user_id);
-- CREATE POLICY "Users can insert own transactions" ON transactions
--   FOR INSERT WITH CHECK (auth.uid() = user_id);
-- CREATE POLICY "Users can update own transactions" ON transactions
--   FOR UPDATE USING (auth.uid() = user_id);
-- CREATE POLICY "Users can delete own transactions" ON transactions
--   FOR DELETE USING (auth.uid() = user_id);
```

## 3. API 키 확인

1. Supabase 대시보드에서 Settings > API 메뉴로 이동
2. 다음 정보를 복사:
   - Project URL 
   - anon public key

## 4. 환경 변수 설정

### 방법 1: .env 파일 사용 (권장)

1. `env.example` 파일을 `.env`로 복사:
   ```bash
   copy env.example .env
   ```

2. `.env` 파일을 열고 실제 값으로 수정:
   ```
   SUPABASE_URL=https://your-project-url.supabase.co
   SUPABASE_ANON_KEY=your-anon-key-here
   ```

### 방법 2: config.js 파일 직접 수정

`config.js` 파일의 `DEFAULT_SUPABASE_URL`과 `DEFAULT_SUPABASE_ANON_KEY` 값을 실제 값으로 수정:

```javascript
const DEFAULT_SUPABASE_URL = 'https://your-project-url.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'your-anon-key-here';
```

## 5. 인증 설정 (선택사항)

현재는 인증 없이 사용하도록 설정되어 있습니다. 
개인 사용을 위해 인증을 추가하려면:

1. Supabase 대시보드에서 Authentication > Settings
2. "Enable email confirmations" 비활성화 (개발용)
3. `script.js`에 사용자 인증 로직 추가

## 6. 테스트

1. `index.html` 파일을 브라우저에서 열기
2. 거래 내역 입력 테스트
3. 요약 및 분석 화면 확인
