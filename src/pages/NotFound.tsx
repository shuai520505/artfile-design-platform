import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container">
      <div className="card">
        <h3>页面不存在或未加载</h3>
        <p className="muted">请选择下方入口继续浏览</p>
        <div className="actions" style={{ marginTop: 12 }}>
          <Link to="/"><button>首页</button></Link>
          <Link to="/style-models"><button className="btn-primary">风格模型中心</button></Link>
          <Link to="/dashboard"><button>工作台</button></Link>
        </div>
      </div>
    </div>
  )
}

