import { useState } from 'react'
import { api } from '../api'

interface UploadResponse {
  file_url?: string;
}

export default function StyleModelCreator() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [styleTags, setStyleTags] = useState('')
  const [modelType, setModelType] = useState<'stable_diffusion'|'midjourney'|'dalle'|'custom'>('stable_diffusion')
  const [isPublic, setIsPublic] = useState(true)
  const [files, setFiles] = useState<File[]>([])
  const [msg, setMsg] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const uploadOne = async (file: File): Promise<string> => {
    const fd = new FormData()
    fd.append('file', file)
    const data: UploadResponse = await api('/api/uploads/image', { method: 'POST', body: fd })
    return data.file_url || ''
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg('')
    setLoading(true)
    try {
      if (!localStorage.getItem('token')) throw new Error('请先登录再提交训练')
      if (files.length < 5 || files.length > 20) throw new Error('请选择5-20张训练图片')
      const uploaded: string[] = []
      for (const f of files) {
        const url = await uploadOne(f)
        uploaded.push(url)
      }
      const tagsArr = styleTags.split(',').map(s=>s.trim()).filter(Boolean)
      const body = { name, description, styleTags: tagsArr, trainingImages: uploaded, modelType, isPublic }
      await api('/api/style-models', { method: 'POST', body: JSON.stringify(body) })
      setMsg('已提交训练任务，稍后在模型广场或数据分析查看状态')
    } catch (err) {
      setMsg(err instanceof Error ? err.message : '提交失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h3>模型训练器</h3>
      <form onSubmit={submit} className="grid-gap" style={{ maxWidth: 640 }}>
        <input className="input" placeholder="模型名称" value={name} onChange={e=>setName(e.target.value)} />
        <input className="input" placeholder="模型描述" value={description} onChange={e=>setDescription(e.target.value)} />
        <input className="input" placeholder="风格标签，逗号分隔（如：二次元,国风）" value={styleTags} onChange={e=>setStyleTags(e.target.value)} />
        <label>模型类型：
          <select className="select" value={modelType} onChange={e=>setModelType(e.target.value as 'stable_diffusion'|'midjourney'|'dalle'|'custom')}>
            <option value="stable_diffusion">Stable Diffusion</option>
            <option value="midjourney">Midjourney</option>
            <option value="dalle">DALL-E</option>
            <option value="custom">自定义</option>
          </select>
        </label>
        <label style={{ display:'flex', alignItems:'center', gap:8 }}>
          <input type="checkbox" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)} />公开模型
        </label>
        <input className="input" type="file" accept="image/*" multiple onChange={e=>setFiles(Array.from(e.target.files||[]))} />
        <button className="btn-primary" disabled={loading} type="submit">{loading? '提交中...':'提交训练'}</button>
      </form>
      {msg && <p style={{ marginTop: 12 }}>{msg}</p>}
    </div>
  )
}
