from datetime import datetime
from database import db

class CompanyEnrich(db.Model):
    __tablename__ = 'company_enrich'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    ai_content = db.Column(db.Text, nullable=True)
    tags = db.Column(db.String(2046), nullable=True)
    ai_content_structure = db.Column(db.Text, nullable=True)
    region_iso_name = db.Column(db.String(128), nullable=True)
    company_name = db.Column(db.String(1024), nullable=True)
    le_id = db.Column(db.BigInteger, nullable=True)
    create_time = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<Company {self.company_name}>'
