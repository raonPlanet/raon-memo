// Supabase 설정
// 기본값 (개발용)
const DEFAULT_SUPABASE_URL = 'https://whoptfviwvmbejhitcvx.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indob3B0ZnZpd3ZtYmVqaGl0Y3Z4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc3NDIxOTcsImV4cCI6MjA3MzMxODE5N30.kmFNc-76O2kMV9jQSZYqat0fZyZuigNpUfgKGc3vgs8';

// 환경 변수에서 읽어오기
// 1. Vite 환경 변수 (VITE_ 접두사)
// 2. 일반 환경 변수 (window.env)
// 3. 기본값
const config = {
  supabaseUrl: 
    (typeof window !== 'undefined' && window.env && window.env.SUPABASE_URL) || 
    DEFAULT_SUPABASE_URL,
  supabaseAnonKey: 
    (typeof window !== 'undefined' && window.env && window.env.SUPABASE_ANON_KEY) || 
    DEFAULT_SUPABASE_ANON_KEY
};

console.log('Config loaded:', config);

export default config;
