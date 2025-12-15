from flask import Flask
from flask_cors import CORS
from backend.src.config import Config
from backend.src.database import db
from backend.src.routes import company_bp

# 创建应用实例
app = Flask(__name__)

# 加载配置
app.config.from_object(Config)

# 初始化数据库
db.init_app(app)

# 配置 CORS
CORS(app, resources={"/*": {"origins": "*"}})


# 注册蓝图
app.register_blueprint(company_bp, url_prefix='/api')

# 创建数据库表
with app.app_context():
    db.create_all()

# 启动应用
if __name__ == '__main__':
    app.run()
