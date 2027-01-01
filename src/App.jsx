import { useState, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import './App.css'

function App() {
  const [files, setFiles] = useState(() => {
    const saved = localStorage.getItem('myFiles')
    return saved ? JSON.parse(saved) : [
      { name: 'main.py', language: 'python', code: 'print("Hello BCA")' },
      { name: 'app.js', language: 'javascript', code: 'console.log("Hello JS")' },
      { name: 'index.html', language: 'html', code: '<h1>Hello</h1>' },
    ]
  })
  const [active, setActive] = useState(0)
  const [output, setOutput] = useState('')

  useEffect(() => {
    localStorage.setItem('myFiles', JSON.stringify(files))
  }, [files])

  const updateCode = (value) => {
    const newFiles = [...files]
    newFiles[active].code = value
    setFiles(newFiles)
  }

  const runCode = async () => {
    const file = files[active]
    if (file.language === 'javascript') {
      try {
        let logs = []
        const oldLog = console.log
        console.log = (...args) => logs.push(args.join(' '))
        eval(file.code)
        console.log = oldLog
        setOutput(logs.join('\n') || 'Code ran successfully')
      } catch (err) {
        setOutput('Error: ' + err.message)
      }
    } else if (file.language === 'python') {
      setOutput('Running...')
      try {
        const res = await fetch('/api/run/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: file.code, language: file.language })
        })
        const data = await res.json()
        setOutput(data.output)
      } catch {
        setOutput('Error: Django backend is not running')
      }
    } else if (file.language === 'html') {
      const win = window.open()
      win.document.write(file.code)
      win.document.close()
      setOutput('HTML opened in new tab')
    } else {
      setOutput('Run not supported for this language yet')
    }
  }

  const createFile = () => {
    const name = prompt('Enter file name (example: test.py, style.css)')
    if (!name) return
    let language = 'plaintext'
    if (name.endsWith('.py')) language = 'python'
    else if (name.endsWith('.js')) language = 'javascript'
    else if (name.endsWith('.html')) language = 'html'
    else if (name.endsWith('.css')) language = 'css'
    else if (name.endsWith('.java')) language = 'java'
    else if (name.endsWith('.c')) language = 'c'
    setFiles([...files, { name, language, code: '' }])
    setActive(files.length)
  }

  const deleteFile = (index, e) => {
    e.stopPropagation()
    if (files.length === 1) return alert('At least 1 file is needed')
    setFiles(files.filter((_, i) => i !== index))
    setActive(0)
  }

  return (
    <div className="app">
      <div className="sidebar">
        <div className="sidebar-head">
          <h3>EXPLORER</h3>
          <button className="new-btn" onClick={createFile}>+ New</button>
        </div>
        {files.map((file, i) => (
          <div key={i} className={i === active ? 'file active' : 'file'} onClick={() => setActive(i)}>
            <span>📄 {file.name}</span>
            <span className="delete" onClick={(e) => deleteFile(i, e)}>×</span>
          </div>
        ))}
      </div>

      <div className="main">
        <div className="tabs">
          <div className="tab-list">
            {files.map((file, i) => (
              <span key={i} className={i === active ? 'tab active-tab' : 'tab'} onClick={() => setActive(i)}>
                {file.name}
              </span>
            ))}
          </div>
          <button className="run" onClick={runCode}>▶ Run</button>
        </div>

        <Editor height="70vh" theme="vs-dark" language={files[active].language} value={files[active].code} onChange={updateCode} />

        <div className="terminal">
          <b>OUTPUT</b>
          <pre>{output}</pre>
        </div>
        <div className="statusbar">
          <span>● {files[active].language}</span>
          <span>{files[active].name} | Saved ✓</span>
        </div>
      </div>
    </div>
  )
}
export default App