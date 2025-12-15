from flask import Blueprint, jsonify, request
from models import CompanyEnrich
from schemas import CompanyEnrichSchema
from database import db

# 创建蓝图
company_bp = Blueprint('company', __name__)

# 创建schema实例
company_schema = CompanyEnrichSchema()
companies_schema = CompanyEnrichSchema(many=True)

# 获取所有公司信息
@company_bp.route('/companies', methods=['GET'])
def get_companies():
    # 获取分页参数
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    # 查询并按公司名称正序排序
    companies_paginate = CompanyEnrich.query.order_by(CompanyEnrich.company_name.asc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    # 序列化数据
    companies = companies_schema.dump(companies_paginate.items)

    # 返回分页数据
    return jsonify({
        'companies': companies,
        'total_pages': companies_paginate.pages,
        'current_page': companies_paginate.page,
        'total_companies': companies_paginate.total,
        'has_next': companies_paginate.has_next,
        'has_prev': companies_paginate.has_prev
    })

# 根据ID获取公司信息
@company_bp.route('/companies/<int:id>', methods=['GET'])
def get_company(id):
    company = CompanyEnrich.query.get(id)
    if not company:
        return jsonify({'message': 'Company not found'}), 404
    return company_schema.jsonify(company)

# 创建新公司信息
@company_bp.route('/companies', methods=['POST'])
def add_company():
    data = request.get_json()
    new_company = CompanyEnrich(
        ai_content=data.get('ai_content'),
        tags=data.get('tags'),
        ai_content_structure=data.get('ai_content_structure'),
        region_iso_name=data.get('region_iso_name'),
        company_name=data.get('company_name'),
        le_id=data.get('le_id')
    )
    db.session.add(new_company)
    db.session.commit()
    return company_schema.jsonify(new_company), 201

# 更新公司信息
@company_bp.route('/companies/<int:id>', methods=['PUT'])
def update_company(id):
    company = CompanyEnrich.query.get(id)
    if not company:
        return jsonify({'message': 'Company not found'}), 404
    
    data = request.get_json()
    company.ai_content = data.get('ai_content', company.ai_content)
    company.tags = data.get('tags', company.tags)
    company.ai_content_structure = data.get('ai_content_structure', company.ai_content_structure)
    company.region_iso_name = data.get('region_iso_name', company.region_iso_name)
    company.company_name = data.get('company_name', company.company_name)
    company.le_id = data.get('le_id', company.le_id)
    
    db.session.commit()
    return company_schema.jsonify(company)

# 删除公司信息
@company_bp.route('/companies/<int:id>', methods=['DELETE'])
def delete_company(id):
    company = CompanyEnrich.query.get(id)
    if not company:
        return jsonify({'message': 'Company not found'}), 404
    
    db.session.delete(company)
    db.session.commit()
    return jsonify({'message': 'Company deleted successfully'})

# 根据公司名称搜索
@company_bp.route('/companies/search', methods=['GET'])
def search_company():
    company_name = request.args.get('company_name')
    if not company_name:
        return jsonify({'message': 'Company name parameter is required'}), 400

    # 获取分页参数
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)

    # 搜索并按公司名称正序排序
    search_result = CompanyEnrich.query.filter(
        CompanyEnrich.company_name.contains(company_name)
    ).order_by(CompanyEnrich.company_name.asc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    # 序列化数据
    companies = companies_schema.dump(search_result.items)

    # 返回分页数据
    return jsonify({
        'companies': companies,
        'total_pages': search_result.pages,
        'current_page': search_result.page,
        'total_companies': search_result.total,
        'has_next': search_result.has_next,
        'has_prev': search_result.has_prev
    })
