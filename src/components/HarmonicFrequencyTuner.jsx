import { useEffect, useRef, useState } from 'react'
import './HarmonicFrequencyTuner.css'

const DREAM_SYMBOLS = [
  '飞翔',
  '坠落',
  '追逐',
  '水',
  '火',
  '蛇',
  '迷宫',
  '失去',
  '重逢',
]

const SYMBOL_MEANINGS = [
  { key: '飞翔', text: '飞翔常被视为摆脱束缚、追求自由的意象，在荣格的视角中，它往往与自我扩展、意识想要突破现实边界相关；在弗洛伊德那里，有时也会与压抑欲望的释放联系在一起。' },
  { key: '坠落', text: '坠落梦多与“失控感”有关，象征对失败、失去支持或地位下滑的担忧，是典型的焦虑型梦境意象。' },
  { key: '追逐', text: '被追或追逐往往代表你在现实中“有东西在逼近”——可能是责任、截止日期、未说出口的情绪，或者你不愿直面的自我一面。' },
  { key: '水', text: '水在梦里多与情绪和潜意识相关：平静的水像稳定的情绪，汹涌的水则提示近期情绪波动或被压抑的感受正在上涌。' },
  { key: '火', text: '火既可能是毁灭、愤怒与失控，也可能是热情、动力与重生，关键在于你在梦中的主观感受是“害怕”还是“兴奋”。' },
  { key: '蛇', text: '蛇是典型的原型意象，在荣格心理学中，常与生命能量、本能欲望和转化过程相关；在很多文化里，它也带有危险、诱惑或疗愈（蜕皮重生）的双重象征。' },
  { key: '迷宫', text: '迷宫象征复杂的处境与内心的困惑，往往反映你正在现实中处理多线并行的问题，或者对未来路径感到不确定。' },
  { key: '牙', text: '牙齿相关的梦（牙齿松动、掉落）常被解读为对衰老、失控感或表达能力受限的担心，有时也对应“形象”“体面”被打破的恐惧。' },
  { key: '失去', text: '在梦中失去某人或某物，往往不只是告别，而是在演练“如果真的失去，我还能不能承受”的心理彩排。' },
  { key: '重逢', text: '重逢象征尚未结束的情感回路——可能是你与某个人、某段时期、某种身份之间，还有话没说完、情绪没走完。' },
]

const EMOTION_HINTS = [
  {
    keys: ['害怕', '恐惧', '慌张', '紧张', '不敢', '躲'],
    label: '恐惧 / 回避',
    text: '梦的底色偏向“恐惧与回避”：你似乎在小心翼翼地避开某件事或某种关系，但它又不断以各种形式靠近你。',
  },
  {
    keys: ['焦虑', '压力', '赶不上', '迟到', '考试', '面试', '工作'],
    label: '焦虑 / 绩效压力',
    text: '梦里透出的，是一种“要完成什么但总差一点”的焦虑感，常见于近期压力较大、对表现有要求的阶段。',
  },
  {
    keys: ['开心', '快乐', '兴奋', '狂喜', '幸福', '轻松'],
    label: '愉悦 / 扩张',
    text: '梦的情绪基调是愉悦和扩张的，说明你最近的某些愿望在心理层面被悄悄“预演”，是一种对更大空间与可能性的试探。',
  },
  {
    keys: ['无助', '绝望', '哭', '难过', '崩溃'],
    label: '无力感',
    text: '梦里那种“怎么也改变不了”的无力，往往对应现实中你已经看见问题，但一时找不到合适出口的阶段。',
  },
]

function HarmonicFrequencyTuner() {
  const [dreamText, setDreamText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [currentSymbolIndex, setCurrentSymbolIndex] = useState(0)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [analysis, setAnalysis] = useState({
    imagery: '',
    emotion: '',
    reality: '',
  })

  const tunerRef = useRef(null)
  const touchZoneRef = useRef(null)
  const knobRef = useRef(null)
  const irisRef = useRef(null)

  useEffect(() => {
    const touchZone = touchZoneRef.current
    const knob = knobRef.current
    const iris = irisRef.current
    const tuner = tunerRef.current

    if (!touchZone || !knob || !iris || !tuner) return

    const MIN_ANGLE = (-150 * Math.PI) / 180
    const MAX_ANGLE = (-30 * Math.PI) / 180
    const RADIUS = 130

    let isDragging = false
    let currentAngle = (-90 * Math.PI) / 180

    const updateKnob = (angle) => {
      let clampedAngle = angle
      if (clampedAngle > MAX_ANGLE) clampedAngle = MAX_ANGLE
      if (clampedAngle < MIN_ANGLE) clampedAngle = MIN_ANGLE

      currentAngle = clampedAngle

      const x = Math.cos(clampedAngle) * RADIUS
      const y = Math.sin(clampedAngle) * RADIUS

      knob.style.transform = `translate(${x}px, ${y}px) rotate(${clampedAngle + Math.PI / 2}rad)`

      iris.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`

      const percent = (clampedAngle - MIN_ANGLE) / (MAX_ANGLE - MIN_ANGLE)
      const idx = Math.round(percent * (DREAM_SYMBOLS.length - 1))
      setCurrentSymbolIndex(idx)
    }

    const handleInput = (e) => {
      if (!isDragging) return
      e.preventDefault()

      const clientX = e.touches ? e.touches[0].clientX : e.clientX
      const clientY = e.touches ? e.touches[0].clientY : e.clientY

      const rect = tuner.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2

      const dx = clientX - centerX
      const dy = clientY - centerY

      const angle = Math.atan2(dy, dx)
      updateKnob(angle)
    }

    const handleMouseDown = (e) => {
      isDragging = true
      handleInput(e)
    }

    const handleMouseUp = () => {
      isDragging = false
    }

    const handleTouchStart = (e) => {
      isDragging = true
      handleInput(e)
    }

    const handleTouchEnd = () => {
      isDragging = false
    }

    updateKnob(currentAngle)

    touchZone.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('mousemove', handleInput)

    touchZone.addEventListener('touchstart', handleTouchStart, { passive: false })
    window.addEventListener('touchend', handleTouchEnd)
    window.addEventListener('touchmove', handleInput, { passive: false })

    return () => {
      touchZone.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('mousemove', handleInput)

      touchZone.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('touchmove', handleInput)
    }
  }, [])

  const buildDreamAnalysis = (text) => {
    const content = text.trim()

    const matchedSymbols = SYMBOL_MEANINGS.filter((item) =>
      content.includes(item.key),
    )
    // 同时把当前调谐到的梦境符号也纳入参考
    const tunedSymbol = DREAM_SYMBOLS[currentSymbolIndex]
    const tunedSymbolMeaning = SYMBOL_MEANINGS.find(
      (item) => item.key === tunedSymbol,
    )

    const imageryParts = []
    if (matchedSymbols.length === 0 && tunedSymbolMeaning) {
      imageryParts.push(
        `从调谐器当前指向的符号来看，你此刻停留在「${tunedSymbol}」这一意象上：${tunedSymbolMeaning.text}`,
      )
    } else {
      if (matchedSymbols.length > 0) {
        imageryParts.push(
          `在这段梦境里，比较突出的意象包括：${matchedSymbols
            .map((m) => `「${m.key}」`)
            .join('、')}。`,
        )
        imageryParts.push(
          matchedSymbols.map((m) => `- ${m.key}：${m.text}`).join('\n'),
        )
      }
      if (tunedSymbolMeaning && !matchedSymbols.find((m) => m.key === tunedSymbol)) {
        imageryParts.push(
          `另外，调谐器此刻指向的「${tunedSymbol}」也可以视作你下意识正在靠近的主题：${tunedSymbolMeaning.text}`,
        )
      }
    }

    // 情绪底色
    let emotionLabel = '情绪混合 / 难以一句话概括'
    let emotionText =
      '这段梦的情绪并不只指向单一方向，更像是几种感受交织在一起，需要你自己回想：醒来时，是更累、还是更轻松？'

    for (const hint of EMOTION_HINTS) {
      if (hint.keys.some((k) => content.includes(k))) {
        emotionLabel = hint.label
        emotionText = hint.text
        break
      }
    }

    const trimmed = content.length > 120 ? `${content.slice(0, 120)}...` : content

    const realityText = `如果把这段梦视作一封「从潜意识寄给现实生活的信」：\n- 信纸上写着的故事是：「${trimmed}」\n- 但它真正想提醒你的，可能是：最近在某个关系、某个选择或某个阶段，你已经感觉到变化在发生，却还没完全准备好说出自己的真实想法。\n梦不会直接给出解法，它只是把你内心尚未说出口的部分，用象征和剧情演了一遍。真正的转折点，仍然会发生在你清醒之后做出的那个小小现实行动里。`

    return {
      imagery: imageryParts.join('\n\n'),
      emotion: `【情绪标签：${emotionLabel}】\n${emotionText}`,
      reality: realityText,
    }
  }

  const handleGenerate = () => {
    if (!dreamText.trim()) {
      setError('请先简单描述一下你的梦。')
      return
    }
    setError('')
    setIsLoading(true)
    setTimeout(() => {
      setAnalysis(buildDreamAnalysis(dreamText))
      setShowAnalysis(true)
      setIsLoading(false)
    }, 400)
  }

  return (
    <div className="dream-layout">
      <div className="tuner-assembly" id="tuner" ref={tunerRef}>
        <svg className="wireframe-layer" viewBox="0 0 400 500">
        <path d="M 50 250 A 150 150 0 0 1 350 250" className="tube-outer" />
        <path d="M 90 250 A 110 110 0 0 1 310 250" className="tube-inner" />

        <ellipse cx="70" cy="250" rx="20" ry="8" transform="rotate(-15 70 250)" />
        <ellipse cx="330" cy="250" rx="20" ry="8" transform="rotate(15 330 250)" />

        <g id="eye-group" transform="translate(200, 262)">
          <defs>
            <clipPath id="eye-clip-path">
              <path d="M -50 0 Q 0 -35 50 0 Q 0 35 -50 0 Z" />
            </clipPath>
          </defs>

          <path d="M -50 0 Q 0 -35 50 0 Q 0 35 -50 0 Z" className="eye-shape" />

          <line x1="-40" y1="-15" x2="-45" y2="-25" />
          <line x1="-25" y1="-25" x2="-28" y2="-38" />
          <line x1="0" y1="-30" x2="0" y2="-45" />
          <line x1="25" y1="-25" x2="28" y2="-38" />
          <line x1="40" y1="-15" x2="45" y2="-25" />

          <g clipPath="url(#eye-clip-path)">
            <g id="iris" ref={irisRef}>
              <circle cx="0" cy="0" r="16" className="eye-iris" />
              <circle cx="0" cy="0" r="2" className="eye-pupil" />

              <line x1="0" y1="-16" x2="0" y2="-4" />
              <line x1="0" y1="16" x2="0" y2="4" />
              <line x1="-16" y1="0" x2="-4" y2="0" />
              <line x1="16" y1="0" x2="4" y2="0" />
              <line x1="-11" y1="-11" x2="-3" y2="-3" />
              <line x1="11" y1="11" x2="3" y2="3" />
              <line x1="11" y1="-11" x2="3" y2="-3" />
              <line x1="-11" y1="11" x2="-3" y2="3" />
            </g>
          </g>
        </g>

        <line x1="200" y1="250" x2="200" y2="400" className="dashed" opacity="0.5" />
        <line x1="50" y1="250" x2="50" y2="450" className="dashed" opacity="0.3" />
        <line x1="350" y1="250" x2="350" y2="450" className="dashed" opacity="0.3" />

        <circle cx="50" cy="250" r="3" className="node" />
        <circle cx="90" cy="250" r="3" className="node" />
        <circle cx="350" cy="250" r="3" className="node" />
        <circle cx="310" cy="250" r="3" className="node" />
        <circle cx="200" cy="250" r="3" className="node" />
        </svg>

        <div className="label-group" style={{ top: '100px', left: '20px' }}>
          <div className="label-main" style={{ transform: 'rotate(-10deg)' }}>
            周波数
          </div>
        </div>

        <div className="label-group" style={{ top: '120px', right: '40px' }}>
          <div className="label-main">同調</div>
        </div>

        <div
          className="label-group"
          style={{ bottom: '150px', left: '50%', transform: 'translateX(-50%)' }}
        >
          <div className="label-data">FREQ. MODULATION</div>
        </div>

        <div className="value-display" id="value-display">
          {DREAM_SYMBOLS[currentSymbolIndex]}
        </div>
        <div className="label-group label-group-bottom">
          <div className="label-data">DREAM SYMBOL // INPUT</div>
        </div>

        <div className="knob-assembly" id="knob" ref={knobRef}>
          <div className="knob-ring" />
          <div
            style={{
              position: 'absolute',
              width: 0,
              height: '130px',
              borderLeft: '1.5px dashed var(--ink-blue)',
              bottom: 0,
              left: 0,
              transform: 'translateX(-0.5px)',
              transformOrigin: 'bottom center',
            }}
          />
        </div>

        <div className="interaction-zone" id="touch-zone" ref={touchZoneRef} />

        <div className="decoration" style={{ top: '50px', right: '50px' }}>
          き
        </div>
        <div
          className="decoration"
          style={{ bottom: '100px', left: '60px', color: 'var(--ink-blue)' }}
        >
          の
        </div>
        <div className="decoration" style={{ bottom: '200px', right: '80px' }}>
          み
        </div>
      </div>

      <div className="dream-panel">
        <h1 className="dream-title">梦境翻译器</h1>
        <p className="dream-subtitle">写下你刚刚做的梦，我们会为你拆解其中的符号、情绪与现实指向。</p>

        <textarea
          id="dream-input"
          className="dream-textarea"
          placeholder="例：我在一座蓝色的城市里追逐一只会发光的猫，它不停跳到更高的屋顶上……"
          value={dreamText}
          onChange={(e) => setDreamText(e.target.value)}
          rows={6}
        />

        <button
          type="button"
          className="dream-button"
          onClick={handleGenerate}
          disabled={isLoading || !dreamText.trim()}
        >
          {isLoading ? '正在拆解梦境…' : '生成梦境拆解'}
        </button>

        {error && <p className="dream-status dream-status-error">{error}</p>}
      </div>

      {showAnalysis && (
        <div className="dream-overlay" role="dialog" aria-modal="true">
          <div className="dream-overlay-card">
            <div className="dream-overlay-header">
              <span className="dream-overlay-tag">FROM DREAM TO REALITY</span>
              <h2 className="dream-overlay-title">梦境拆解副本</h2>
            </div>

            <div className="dream-overlay-section">
              <h3>意象词典：梦里的符号在说什么</h3>
              <p className="dream-overlay-text">
                {analysis.imagery || '这段梦里没有特别突出的固定意象，更像是一种整体氛围的呈现。'}
              </p>
            </div>

            <div className="dream-overlay-section">
              <h3>情绪底色：比情节更真实的部分</h3>
              <p className="dream-overlay-text">{analysis.emotion}</p>
            </div>

            <div className="dream-overlay-section">
              <h3>从梦到现实：这封信在提醒什么</h3>
              <p className="dream-overlay-text">{analysis.reality}</p>
            </div>

            <div className="dream-overlay-actions">
              <button
                type="button"
                className="dream-button"
                onClick={async () => {
                  const fullText = [
                    '【意象词典】',
                    analysis.imagery,
                    '',
                    '【情绪底色】',
                    analysis.emotion,
                    '',
                    '【从梦到现实】',
                    analysis.reality,
                  ]
                    .join('\n')
                    .trim()
                  try {
                    await navigator.clipboard.writeText(fullText)
                  } catch {
                    // ignore
                  }
                }}
              >
                复制这份梦境拆解
              </button>
            </div>
          </div>
          <button
            type="button"
            className="dream-overlay-close"
            onClick={() => setShowAnalysis(false)}
            aria-label="关闭梦境拆解"
          >
            <span className="dream-overlay-close-icon" />
          </button>
        </div>
      )}
    </div>
  )
}

export default HarmonicFrequencyTuner

