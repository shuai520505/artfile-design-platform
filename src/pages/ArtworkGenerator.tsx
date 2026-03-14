import { useEffect, useRef, useState } from 'react'
import { api } from '../api'

export default function ArtworkGenerator() {
  const [prompt, setPrompt] = useState('')
  const [styleModelId, setStyleModelId] = useState('')
  const [models, setModels] = useState<any[]>([])
  const [steps, setSteps] = useState(25)
  const [guidanceScale, setGuidanceScale] = useState(7.5)
  const [size, setSize] = useState<'square_hd'|'portrait_4_3'|'landscape_16_9'>('square_hd')
  const [negativePrompt, setNegativePrompt] = useState('')
  const [seed, setSeed] = useState<number | ''>('')
  const [count, setCount] = useState(3)
  const [imgUrls, setImgUrls] = useState<string[]>([])
  const imgUrlsRef = useRef<string[]>([])
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const refreshTimer = useRef<any>(null)
  const refreshCount = useRef<number>(0)

  useEffect(()=>{
    api('/api/style-models/discover')
      .then((res: any)=> setModels(res.styleModels||[]))
      .catch(()=> setModels([]))
  },[])

  const generate = async () => {
    setLoading(true)
    setMsg('')
    try {
      const dims = size === 'square_hd' ? { width:1024, height:1024 }
        : size === 'portrait_4_3' ? { width:1024, height:1365 }
        : { width:1280, height:720 }
      const body = { prompt, styleModelId, count, parameters: { steps, guidanceScale, negativePrompt, seed: seed === '' ? undefined : Number(seed), ...dims } }
      const data: any = await api('/api/style-models/generate', { method:'POST', body: JSON.stringify(body) })
      const urls: string[] = (data.generatedArtworks || []).map((g:any)=> g.url).filter(Boolean)
      const proxied = urls.map(u=> u.includes('trae-api-sg.mchost.guru') ? `/api/proxy/image?url=${encodeURIComponent(u)}` : u)
      setImgUrls(proxied)
      if (proxied.some(u=> u.includes('/api/proxy/image'))) {
        startAutoRefresh()
      }
      setMsg('生成完成')
    } catch (e: any) {
      setMsg(e.message || '生成失败')
    } finally {
      setLoading(false)
    }
  }

  const startAutoRefresh = () => {
    stopAutoRefresh()
    refreshCount.current = 0
    const probe = async () => {
      refreshCount.current += 1
      try {
        const current = imgUrlsRef.current
        const metas: any[] = await Promise.all(current.map(u=> api(`/api/proxy/image/meta?url=${encodeURIComponent(u.replace(/^\/api\/proxy\/image\?url=/,''))}`)))
        const ready = metas.map(m=> {
          const len = Number(m?.data?.contentLength || 0)
          const ct = String(m?.data?.contentType || '')
          return len > 10240 && ct.startsWith('image/')
        })
        setImgUrls(prev=> prev.map((u,i)=> ready[i] ? (u.split('?')[0] + `?t=${Date.now()}`) : u))
        if (ready.length > 0 && ready.every(Boolean)) {
          stopAutoRefresh()
          return
        }
      } catch {}
      if (refreshCount.current >= 60) stopAutoRefresh()
    }
    refreshTimer.current = setInterval(probe, 2000)
  }

  const stopAutoRefresh = () => {
    if (refreshTimer.current) {
      clearInterval(refreshTimer.current)
      refreshTimer.current = null
    }
  }

  useEffect(()=>{
    imgUrlsRef.current = imgUrls
  }, [imgUrls])

  useEffect(()=>{
    return ()=> stopAutoRefresh()
  }, [])

  return (
    <div className="card">
      <h3>艺术作品生成器</h3>
      <div className="grid-gap" style={{ maxWidth: 640 }}>
        <input className="input" placeholder="输入关键词提示词" value={prompt} onChange={e=>setPrompt(e.target.value)} />
        <label>选择风格模型：
          <select className="select" value={styleModelId} onChange={e=>setStyleModelId(e.target.value)}>
            <option value="">未选择</option>
            {models.map((m:any)=>(<option key={m.id} value={m.id}>{m.name}</option>))}
          </select>
        </label>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        <label>步数<input className="input" type="number" value={steps} onChange={e=>setSteps(parseInt(e.target.value||'25'))} /></label>
        <label>引导系数<input className="input" type="number" step="0.5" value={guidanceScale} onChange={e=>setGuidanceScale(parseFloat(e.target.value||'7.5'))} /></label>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr auto', gap:12 }}>
        <label>负面关键词<input className="input" placeholder="如：不模糊、无噪点" value={negativePrompt} onChange={e=>setNegativePrompt(e.target.value)} /></label>
        <label>随机种子<input className="input" type="number" placeholder="留空为随机" value={seed} onChange={e=>setSeed(e.target.value as any)} /></label>
        <button className="btn" onClick={()=>setSeed(Math.floor(Math.random()*1000000000))}>随机</button>
      </div>
        <label>图片尺寸：
          <select className="select" value={size} onChange={e=>setSize(e.target.value as any)}>
            <option value="square_hd">方形高清</option>
            <option value="portrait_4_3">竖版 4:3</option>
            <option value="landscape_16_9">横版 16:9</option>
          </select>
        </label>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <label>生成数量<input className="input" type="number" min={1} max={10} value={count} onChange={e=>setCount(Math.max(1, Math.min(10, parseInt(e.target.value||'3'))))} /></label>
        </div>
        <button className="btn-primary" disabled={loading || !prompt || !styleModelId} onClick={generate}>{loading? '生成中...':'生成作品'}</button>
        {msg && <p>{msg}</p>}
        {imgUrls.length > 0 && (
          <div className="grid-gap" style={{ gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))' }}>
            {imgUrls.map((u, i)=> (
              <div key={i} className="card" style={{ padding:8 }}>
                <img src={u} alt="生成结果" style={{ width:'100%', borderRadius:8 }} />
                <div className="actions" style={{ marginTop:8 }}>
                  <button className="btn" onClick={()=> setImgUrls(prev=> prev.map((x, idx)=> idx===i ? x + (x.includes('?') ? `&t=${Date.now()}` : `?t=${Date.now()}`) : x))}>强制刷新</button>
                </div>
              </div>
            ))}
            <div className="actions" style={{ marginTop:8 }}>
              <button className="btn" onClick={()=> startAutoRefresh()}>全部自动刷新10次</button>
              <button className="btn" onClick={stopAutoRefresh}>停止自动刷新</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
