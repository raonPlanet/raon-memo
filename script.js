// Supabase 설정을 config.js에서 가져오기
import config from './config.js';

// Supabase 클라이언트 초기화
const { createClient } = supabase;
const supabaseClient = createClient(config.supabaseUrl, config.supabaseAnonKey);

// 전역 변수
let currentType = '지출';
let selectedTags = [];

// DOM 요소들
const navButtons = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');
const transactionForm = document.getElementById('transaction-form');
const dateInput = document.getElementById('date');
const itemInput = document.getElementById('item');
const amountInput = document.getElementById('amount');
const toggleButtons = document.querySelectorAll('.toggle-btn');
const tagInput = document.getElementById('tag-input');
const addTagBtn = document.getElementById('add-tag');
const selectedTagsContainer = document.getElementById('selected-tags');
const totalExpenseElement = document.getElementById('total-expense');
const totalIncomeElement = document.getElementById('total-income');
const balanceElement = document.getElementById('balance');
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const itemsListElement = document.getElementById('items-list');
const tagsListElement = document.getElementById('tags-list');

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    // 오늘 날짜로 설정
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    
    // 기본 태그 설정
    selectedTags = ['#지출'];
    updateSelectedTagsDisplay();
    
    // 이벤트 리스너 등록
    setupEventListeners();
    
    // 초기 데이터 로드
    loadSummaryData();
    loadAnalyticsData();
});

// 이벤트 리스너 설정
function setupEventListeners() {
    // 네비게이션 버튼
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    
    // 폼 제출
    transactionForm.addEventListener('submit', handleFormSubmit);
    
    // 토글 버튼
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', () => toggleType(btn.dataset.type));
    });
    
    // 태그 추가
    addTagBtn.addEventListener('click', addTag);
    tagInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTag();
        }
    });
    
    // 분석 탭 버튼
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
}

// 뷰 전환
function switchView(viewName) {
    // 네비게이션 버튼 상태 업데이트
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.view === viewName) {
            btn.classList.add('active');
        }
    });
    
    // 뷰 표시/숨김
    views.forEach(view => {
        view.classList.remove('active');
        if (view.id === `${viewName}-view`) {
            view.classList.add('active');
        }
    });
    
    // 뷰별 데이터 로드
    if (viewName === 'summary') {
        loadSummaryData();
    } else if (viewName === 'analytics') {
        loadAnalyticsData();
    }
}

// 구분 토글
function toggleType(type) {
    currentType = type;
    toggleButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === type) {
            btn.classList.add('active');
        }
    });
    
    // 기본 태그 업데이트
    if (selectedTags.length === 0 || selectedTags.includes('#지출') || selectedTags.includes('#수입')) {
        // 기존 기본 태그 제거
        selectedTags = selectedTags.filter(tag => tag !== '#지출' && tag !== '#수입');
        // 새로운 기본 태그 추가
        selectedTags.unshift(type === '지출' ? '#지출' : '#수입');
        updateSelectedTagsDisplay();
    }
}

// 태그 추가
function addTag() {
    const tagText = tagInput.value.trim();
    if (!tagText) return;
    
    // # 기호 추가 (없는 경우)
    const tag = tagText.startsWith('#') ? tagText : `#${tagText}`;
    
    // 중복 확인
    if (selectedTags.includes(tag)) {
        showMessage('이미 추가된 태그입니다.', 'error');
        return;
    }
    
    // 최대 5개 제한
    if (selectedTags.length >= 5) {
        showMessage('태그는 최대 5개까지 추가할 수 있습니다.', 'error');
        return;
    }
    
    selectedTags.push(tag);
    tagInput.value = '';
    updateSelectedTagsDisplay();
}

// 선택된 태그 표시 업데이트
function updateSelectedTagsDisplay() {
    selectedTagsContainer.innerHTML = '';
    selectedTags.forEach(tag => {
        const tagElement = document.createElement('div');
        tagElement.className = 'tag';
        tagElement.innerHTML = `
            ${tag}
            <button class="remove-tag" onclick="removeTag('${tag}')">&times;</button>
        `;
        selectedTagsContainer.appendChild(tagElement);
    });
}

// 태그 제거
function removeTag(tag) {
    selectedTags = selectedTags.filter(t => t !== tag);
    updateSelectedTagsDisplay();
}

// 폼 제출 처리
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
        date: dateInput.value,
        item: itemInput.value.trim(),
        amount: parseFloat(amountInput.value),
        type: currentType,
        tags: selectedTags
    };
    
    // 유효성 검사
    if (!formData.item || !formData.amount || formData.amount <= 0) {
        showMessage('모든 필드를 올바르게 입력해주세요.', 'error');
        return;
    }
    
    try {
        // Supabase에 데이터 저장
        const { data, error } = await supabaseClient
            .from('transactions')
            .insert([formData]);
        
        if (error) throw error;
        
        showMessage('거래 내역이 저장되었습니다.', 'success');
        
        // 폼 초기화
        resetForm();
        
        // 요약 데이터 새로고침
        if (document.getElementById('summary-view').classList.contains('active')) {
            loadSummaryData();
        }
        
    } catch (error) {
        console.error('Error saving transaction:', error);
        showMessage('저장 중 오류가 발생했습니다.', 'error');
    }
}

// 폼 초기화
function resetForm() {
    itemInput.value = '';
    amountInput.value = '';
    selectedTags = ['#지출'];
    updateSelectedTagsDisplay();
    currentType = '지출';
    toggleType('지출');
}

// 메시지 표시
function showMessage(message, type) {
    // 기존 메시지 제거
    const existingMessage = document.querySelector('.error, .success');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const messageElement = document.createElement('div');
    messageElement.className = type;
    messageElement.textContent = message;
    
    const activeView = document.querySelector('.view.active');
    activeView.insertBefore(messageElement, activeView.firstChild);
    
    // 3초 후 자동 제거
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 3000);
}

// 요약 데이터 로드
async function loadSummaryData() {
    try {
        const currentDate = new Date();
        const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        
        // 지출 합계
        const { data: expenseData, error: expenseError } = await supabaseClient
            .from('transactions')
            .select('amount')
            .eq('type', '지출')
            .gte('date', startOfMonth.toISOString().split('T')[0])
            .lte('date', endOfMonth.toISOString().split('T')[0]);
        
        if (expenseError) throw expenseError;
        
        // 수입 합계
        const { data: incomeData, error: incomeError } = await supabaseClient
            .from('transactions')
            .select('amount')
            .eq('type', '수입')
            .gte('date', startOfMonth.toISOString().split('T')[0])
            .lte('date', endOfMonth.toISOString().split('T')[0]);
        
        if (incomeError) throw incomeError;
        
        const totalExpense = expenseData.reduce((sum, item) => sum + item.amount, 0);
        const totalIncome = incomeData.reduce((sum, item) => sum + item.amount, 0);
        const balance = totalIncome - totalExpense;
        
        totalExpenseElement.textContent = formatCurrency(totalExpense);
        totalIncomeElement.textContent = formatCurrency(totalIncome);
        balanceElement.textContent = formatCurrency(balance);
        
    } catch (error) {
        console.error('Error loading summary data:', error);
        showMessage('데이터를 불러오는 중 오류가 발생했습니다.', 'error');
    }
}

// 분석 데이터 로드
async function loadAnalyticsData() {
    try {
        const currentDate = new Date();
        const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        
        // 항목별 지출
        const { data: itemsData, error: itemsError } = await supabaseClient
            .from('transactions')
            .select('item, amount')
            .eq('type', '지출')
            .gte('date', startOfMonth.toISOString().split('T')[0])
            .lte('date', endOfMonth.toISOString().split('T')[0]);
        
        if (itemsError) throw itemsError;
        
        // 태그별 지출
        const { data: tagsData, error: tagsError } = await supabaseClient
            .from('transactions')
            .select('tags, amount')
            .eq('type', '지출')
            .gte('date', startOfMonth.toISOString().split('T')[0])
            .lte('date', endOfMonth.toISOString().split('T')[0]);
        
        if (tagsError) throw tagsError;
        
        // 항목별 집계
        const itemsMap = new Map();
        itemsData.forEach(item => {
            const current = itemsMap.get(item.item) || 0;
            itemsMap.set(item.item, current + item.amount);
        });
        
        // 태그별 집계
        const tagsMap = new Map();
        tagsData.forEach(item => {
            if (item.tags && item.tags.length > 0) {
                item.tags.forEach(tag => {
                    const current = tagsMap.get(tag) || 0;
                    tagsMap.set(tag, current + item.amount);
                });
            }
        });
        
        // UI 업데이트
        updateItemsList(itemsMap);
        updateTagsList(tagsMap);
        
    } catch (error) {
        console.error('Error loading analytics data:', error);
        showMessage('분석 데이터를 불러오는 중 오류가 발생했습니다.', 'error');
    }
}

// 항목별 리스트 업데이트
function updateItemsList(itemsMap) {
    itemsListElement.innerHTML = '';
    
    if (itemsMap.size === 0) {
        itemsListElement.innerHTML = '<p class="loading">데이터가 없습니다.</p>';
        return;
    }
    
    const sortedItems = Array.from(itemsMap.entries())
        .sort((a, b) => b[1] - a[1]);
    
    sortedItems.forEach(([item, amount]) => {
        const itemElement = document.createElement('div');
        itemElement.className = 'analytics-item';
        itemElement.innerHTML = `
            <span class="analytics-item-name">${item}</span>
            <span class="analytics-item-amount">${formatCurrency(amount)}</span>
        `;
        itemsListElement.appendChild(itemElement);
    });
}

// 태그별 리스트 업데이트
function updateTagsList(tagsMap) {
    tagsListElement.innerHTML = '';
    
    if (tagsMap.size === 0) {
        tagsListElement.innerHTML = '<p class="loading">데이터가 없습니다.</p>';
        return;
    }
    
    const sortedTags = Array.from(tagsMap.entries())
        .sort((a, b) => b[1] - a[1]);
    
    sortedTags.forEach(([tag, amount]) => {
        const tagElement = document.createElement('div');
        tagElement.className = 'analytics-item';
        tagElement.innerHTML = `
            <span class="analytics-item-name">${tag}</span>
            <span class="analytics-item-amount">${formatCurrency(amount)}</span>
        `;
        tagsListElement.appendChild(tagElement);
    });
}

// 탭 전환
function switchTab(tabName) {
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
    
    tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === `${tabName}-tab`) {
            content.classList.add('active');
        }
    });
}

// 통화 포맷팅
function formatCurrency(amount) {
    return new Intl.NumberFormat('ko-KR', {
        style: 'currency',
        currency: 'KRW'
    }).format(amount);
}
