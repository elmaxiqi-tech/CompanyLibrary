// API 基础 URL
const API_BASE_URL = 'http://localhost:5000/api';

// 当前页码和每页数量
let currentPage = 1;
const perPage = 10;

// 当前搜索关键词
let currentSearchKeyword = '';

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', () => {
    // 加载公司列表
    loadCompanies();
    
    // 绑定搜索事件
    document.getElementById('search-btn').addEventListener('click', handleSearch);
    
    // 绑定重置事件
    document.getElementById('reset-btn').addEventListener('click', handleReset);
    
    // 绑定分页事件
    document.getElementById('prev-btn').addEventListener('click', () => goToPage(currentPage - 1));
    document.getElementById('next-btn').addEventListener('click', () => goToPage(currentPage + 1));
    
    // 绑定关闭详情事件
    document.getElementById('close-detail').addEventListener('click', hideCompanyDetail);
    
    // 绑定回车键搜索
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
});

// 加载公司列表
async function loadCompanies(page = 1, searchKeyword = '') {
    try {
        let url;
        
        // 构建请求 URL
        if (searchKeyword) {
            url = `${API_BASE_URL}/companies/search?company_name=${encodeURIComponent(searchKeyword)}&page=${page}&per_page=${perPage}`;
        } else {
            url = `${API_BASE_URL}/companies?page=${page}&per_page=${perPage}`;
        }
        
        // 发送请求
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        // 解析响应数据
        const data = await response.json();
        
        // 渲染公司列表
        renderCompanyList(data.companies);
        
        // 更新分页信息
        updatePagination(data);
        
        // 更新当前页码和搜索关键词
        currentPage = data.current_page;
        currentSearchKeyword = searchKeyword;
    } catch (error) {
        console.error('Error loading companies:', error);
        alert('加载公司列表失败，请稍后重试');
    }
}

// 渲染公司列表
function renderCompanyList(companies) {
    const companyList = document.getElementById('company-list');
    
    // 清空列表
    companyList.innerHTML = '';
    
    // 添加公司项
    companies.forEach(company => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="company-name">${escapeHtml(company.company_name || '未命名公司')}</div>
            <div class="region-name">${escapeHtml(company.region_iso_name || '未指定地区')}</div>
        `;
        
        // 绑定点击事件
        li.addEventListener('click', () => showCompanyDetail(company.id));
        
        companyList.appendChild(li);
    });
}

// 更新分页信息
function updatePagination(data) {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const pageInfo = document.getElementById('page-info');
    
    // 更新按钮状态
    prevBtn.disabled = !data.has_prev;
    nextBtn.disabled = !data.has_next;
    
    // 更新页码信息
    pageInfo.textContent = `第 ${data.current_page} 页，共 ${data.total_pages} 页`;
}

// 跳转到指定页码
function goToPage(page) {
    loadCompanies(page, currentSearchKeyword);
}

// 处理搜索
function handleSearch() {
    const searchInput = document.getElementById('search-input');
    const searchKeyword = searchInput.value.trim();
    
    // 重置页码并加载搜索结果
    loadCompanies(1, searchKeyword);
}

// 处理重置
function handleReset() {
    const searchInput = document.getElementById('search-input');
    searchInput.value = '';
    
    // 重置页码并加载所有公司
    loadCompanies(1, '');
}

// 显示公司详情
async function showCompanyDetail(companyId) {
    try {
        // 发送请求获取公司详情
        const response = await fetch(`${API_BASE_URL}/companies/${companyId}`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        // 解析响应数据
        const company = await response.json();
        
        // 渲染公司详情
        renderCompanyDetail(company);
        
        // 显示详情区域
        document.getElementById('company-detail').style.display = 'block';
    } catch (error) {
        console.error('Error loading company detail:', error);
        alert('加载公司详情失败，请稍后重试');
    }
}

// 渲染公司详情
function renderCompanyDetail(company) {
    const detailContent = document.getElementById('detail-content');
    
    // 设置详情标题
    document.getElementById('detail-title').textContent = `公司详情 - ${escapeHtml(company.company_name || '未命名公司')}`;
    
    // 渲染详情内容
    detailContent.innerHTML = `
        <div class="detail-item">
            <span class="detail-label">公司名称：</span>
            <span class="detail-value">${escapeHtml(company.company_name || '未设置')}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">地区：</span>
            <span class="detail-value">${escapeHtml(company.region_iso_name || '未设置')}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">LE ID：</span>
            <span class="detail-value">${escapeHtml(company.le_id || '未设置')}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">AI 内容：</span>
            <span class="detail-value">${escapeHtml(company.ai_content || '未设置')}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">标签：</span>
            <span class="detail-value">${escapeHtml(company.tags || '未设置')}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">AI 内容结构：</span>
            <span class="detail-value">${escapeHtml(company.ai_content_structure || '未设置')}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">创建时间：</span>
            <span class="detail-value">${escapeHtml(company.create_time || '未设置')}</span>
        </div>
    `;
}

// 隐藏公司详情
function hideCompanyDetail() {
    document.getElementById('company-detail').style.display = 'none';
}

// HTML 转义函数
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
