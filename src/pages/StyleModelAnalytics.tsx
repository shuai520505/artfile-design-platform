import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'

interface StyleModel {
  id: string;
  name: string;
}

interface AnalyticsResponse {
  analytics?: {
    totalGenerations?: number;
    averageGenerationTime?: number;
    averageQualityScore?: number;
    ratingDistribution?: Record<number, number>;
    recentGenerations?: Array<{
      created_at?: string;
      url?: string;
      prompt?: string;
    }>;
  };
}

export default function StyleModelAnalytics() {
  const [styleModelId, setStyleModelId] = useState('')
  const [models, setModels] = useState<StyleModel[]>([])
  const [data, setData] = useState<AnalyticsResponse | null>(null)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(()=>{
    api<{ styleModels?: StyleModel[] }>('/api/style-models/discover')
      .then((res)=> setModels(res.styleModels||[]))
      .catch(()=> setModels([]))
  },[])

  const load = async () => {
    setMsg('')
    setLoading(true)
    try {
      const idOrName = styleModelId.trim()
      const res = await api<AnalyticsResponse>(`/api/style-models/${idOrName}/analytics`)
      setData(res)
    } catch (err) {
      setMsg(err instanceof Error ? err.message : '加载失败')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  const metrics = useMemo(()=>{
    const a = data?.analytics
    if (!a) return null
    return [
      { label:'总生成次数', value: a.totalGenerations },
      { label:'平均生成时长(秒)', value: a.averageGenerationTime },
      { label:'平均质量评分', value: a.averageQualityScore },
    ]
  },[data])

  return (
    <div className="card">
      <h3>数据分析仪表板</h3>
      <div className="grid-gap" style={{ maxWidth: 960 }}>
        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:12 }}>
          <input className="input" placeholder="输入模型ID或名称" value={styleModelId} onChange={e=>setStyleModelId(e.target.value)} />
          <button className="btn-primary" onClick={load} disabled={!styleModelId || loading}>{loading? '加载中...':'加载分析'}</button>
        </div>
        <label>或选择公开模型：
          <select className="select" value={styleModelId} onChange={e=>setStyleModelId(e.target.value)}>
            <option value="">未选择</option>
            {models.map((m)=>(<option key={m.id} value={m.id}>{m.name}</option>))}
          </select>
        </label>

        {msg && <p>{msg}</p>}

        {data && (
          <div className="grid-gap" style={{ gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))' }}>
            {metrics?.map((m)=>(
              <div key={m.label} className="card" style={{ padding:16 }}>
                <div className="section-title" style={{ marginBottom:8 }}>{m.label}</div>
                <div style={{ fontSize:24, fontWeight:600 }}>{m.value}</div>
              </div>
            ))}
          </div>
        )}

        {data?.analytics?.ratingDistribution && (
          <div className="card" style={{ padding:16 }}>
            <div className="section-title">评分分布</div>
            <div className="grid-gap" style={{ gridTemplateColumns:'1fr', gap:8 }}>
              {[5,4,3,2,1].map((r:number)=>{
                const dist = data.analytics!.ratingDistribution!;
                const count: number = dist[r] || 0
                const total: number = Object.values(dist).reduce((s:number, v:number)=> s + v, 0) || 1
                const pct = Math.round((count/total)*100)
                return (
                  <div key={r} style={{ display:'grid', gridTemplateColumns:'60px 1fr 60px', gap:12, alignItems:'center' }}>
                    <span className="muted">{r}★</span>
                    <div style={{ height:8, background:'#eef2f7', borderRadius:999 }}>
                      <div style={{ width:`${pct}%`, height:'100%', background:'#f59e0b', borderRadius:999 }} />
                    </div>
                    <span style={{ textAlign:'right' }}>{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {data?.analytics?.recentGenerations && data.analytics.recentGenerations.length > 0 && (
          <div className="card" style={{ padding:16 }}>
            <div className="section-title">近期生成</div>
            <div className="grid-gap" style={{ gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))' }}>
              {data.analytics.recentGenerations.map((g, i)=> (
                <div key={i} className="card" style={{ padding:12 }}>
                  <div style={{ fontSize:12 }} className="muted">{new Date(g.created_at||Date.now()).toLocaleString()}</div>
                  {g.url && <img src={g.url} alt="生成" style={{ width:'100%', borderRadius:8, marginTop:8 }} />}
                  <div style={{ marginTop:8 }}>{g.prompt}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!data && !msg && (
          <div className="card" style={{ padding:16 }}>
            <div className="section-title">提示</div>
            <p className="subtitle">输入模型ID或名称，或从公开模型列表中选择，然后点击“加载分析”。</p>
          </div>
        )}

        {data && (
          <details>
            <summary>原始数据</summary>
            <pre style={{ background:'#f9fafb', padding:12, borderRadius:12, overflow:'auto' }}>{JSON.stringify(data, null, 2)}</pre>
          </details>
        )}
      </div>
    </div>
  )
}
