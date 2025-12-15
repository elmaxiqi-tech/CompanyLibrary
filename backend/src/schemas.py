from marshmallow_sqlalchemy import SQLAlchemyAutoSchema
from models import CompanyEnrich
from database import db

class CompanyEnrichSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = CompanyEnrich
        sqla_session = db.session
        load_instance = True
        include_fk = True
