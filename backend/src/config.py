import os
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

class Config:
    # 数据库配置
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URI', 'sqlite:///company.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    # 应用密钥
    SECRET_KEY = os.getenv('SECRET_KEY', 'your-secret-key-here')
    # 调试模式
    DEBUG = os.getenv('DEBUG', 'True') == 'True'