-- 기존 정책 삭제
DROP POLICY IF EXISTS "Users can view own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can update own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can delete own transactions" ON transactions;
DROP POLICY IF EXISTS "Allow all operations for anonymous users" ON transactions;

-- 새로운 정책 생성 (인증 없이 사용 가능)
CREATE POLICY "Allow all operations for anonymous users" ON transactions
  FOR ALL USING (true) WITH CHECK (true);