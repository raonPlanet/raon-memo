# 📄 단순 가계부 PRD (memo-prd.md)

## 1. 목적
- 개인이 **가볍고 빠르게** 지출/수입 내역을 기록할 수 있는 단순 가계부 제공
- 최소한의 UI와 기능으로 누구나 쉽게 사용 가능
- 월간 합계와 간단한 통계(항목/태그별) 확인 지원

---

## 2. 주요 기능

### 2.1 데이터 입력
- **필수 필드**
  - 날짜: 자동 선택(오늘 날짜), 수정 가능
  - 항목: 자유 입력 (예: 식비, 교통비, 월급 등)
  - 금액: 숫자 입력
  - 구분: 지출 / 수입 (기본값 = 지출)
  - 태그: 최대 5개 선택 가능 (#식사, #교통, #여행 등)

### 2.2 조회 및 통계
- **월간 합계**
  - 월간 지출 총액
  - 월간 수입 총액
- **항목별 합계**
  - 예: “식비: 250,000원, 교통비: 100,000원”
- **태그별 합계**
  - 예: “#여행: 150,000원, #가족: 200,000원”

---

## 3. 화면 흐름 (간단 예시)

1. **입력 화면**
   - [날짜] [항목] [금액] [지출/수입 토글] [태그 선택] → [저장]
2. **월간 요약 화면**
   - “이번 달 지출: ○○원 / 수입: ○○원”
3. **분석 화면**
   - 항목별 / 태그별 합계 표시 (리스트 또는 간단 차트)

---

## 4. 기술 및 저장 방식
- **Frontend**: 최소 UI (HTML + CSS + JS, 모바일/웹 대응)
- **Database**: Supabase (Free Tier)
  - Postgres 테이블 활용 (파일 저장 대신 테이블 구조 권장)
  - 효율적인 `SUM`, `GROUP BY` 집계 가능
  - Row-Level Security(RLS) 적용해 개인 데이터 보호

### 4.1 데이터베이스 테이블 예시
```sql
create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  date date not null default now(),
  item text not null,
  amount numeric not null,
  type text check (type in ('지출','수입')) default '지출',
  tags text[] default '{}'
);
```

### 4.2 예시 쿼리
- 월간 지출 합계:
```sql
select sum(amount) from transactions
where type = '지출' and date_trunc('month', date) = date_trunc('month', current_date);
```
- 태그별 합계:
```sql
select unnest(tags) as tag, sum(amount)
from transactions
where type = '지출'
group by tag;
```

---

## 5. UI 컨셉 (가볍고 심플)
- **메인 컬러**: 흰색 + 파스텔 포인트
- **입력 영역**: 카드 스타일 (둥근 모서리, 그림자 최소)
- **버튼**: 단순 토글 (지출 = 빨강, 수입 = 파랑)
- **통계 영역**: 텍스트 우선, 필요시 원형 차트 1개만 제공

---

## 6. 제약 조건
- **불필요한 기능 제외**: 예산 관리, 자산 연동, 복잡한 시각화는 제거
- Supabase Free Tier(500MB DB, 1GB 파일, 5GB egress) 내에서 동작
- 다중 기기 동기화는