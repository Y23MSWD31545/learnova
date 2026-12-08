import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TbBrain,
  TbSend,
  TbTrash,
  TbArrowLeft,
  TbAlertCircle,
  TbSparkles,
  TbUser,
  TbLoader2,
} from 'react-icons/tb'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'
import { sendChatMessage } from '../services/api'

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm your Learnova AI Tutor. Ask me anything about Python variables, operators, data types, loops, debugging, or any concept you're practicing — I'll guide you step by step.",
  isWelcome: true,
}

const STORAGE_KEY_PREFIX = 'learnova_ai_tutor_history'
const CONVERSATIONS_KEY_PREFIX = 'learnova_ai_tutor_conversations'

const createNewConversation = () => ({
  id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  title: 'New Chat',
  messages: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
})

const getConversationsStorageKey = () =>
  `${CONVERSATIONS_KEY_PREFIX}_${getChatStorageKey().split('_').pop()}`

const loadConversations = () => {
  const storageKey = getConversationsStorageKey()

  try {
    const saved = localStorage.getItem(storageKey)

    if (saved) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (chat) =>
              chat &&
              typeof chat.id === 'string' &&
              Array.isArray(chat.messages)
          )
          .sort((a, b) => b.updatedAt - a.updatedAt)
      }
    }

    // Migrate the existing single-chat history into the new format.
    const oldMessages = loadSavedMessages(getChatStorageKey())
      .filter((message) => !message.isWelcome)

    if (oldMessages.length > 0) {
      const migratedChat = {
        ...createNewConversation(),
        title: oldMessages[0].content.slice(0, 40),
        messages: oldMessages.map(({ role, content }) => ({
          role,
          content,
        })),
      }

      localStorage.setItem(storageKey, JSON.stringify([migratedChat]))
      return [migratedChat]
    }
  } catch {
    // Ignore invalid or inaccessible localStorage data.
  }

  return []
}

const saveConversations = (conversations) => {
  try {
    localStorage.setItem(
      getConversationsStorageKey(),
      JSON.stringify(conversations)
    )
  } catch {
    // Ignore storage quota or access errors.
  }
}
/**
 * Resolves a per-user localStorage key using the logged-in student ID
 * so conversation histories stay isolated across student accounts.
 */
const getChatStorageKey = () => {
  try {
    const raw = localStorage.getItem('learnovaUser')
    if (!raw) return `${STORAGE_KEY_PREFIX}_guest`
    const parsed = JSON.parse(raw)
    const rawId = parsed?.id ?? parsed?.studentId ?? parsed?.userId ?? null
    const numericId = Number(rawId)
    if (rawId != null && rawId !== '' && Number.isFinite(numericId) && numericId > 0) {
      return `${STORAGE_KEY_PREFIX}_${numericId}`
    }
  } catch {
    // Ignore malformed user object
  }
  return `${STORAGE_KEY_PREFIX}_guest`
}

/**
 * Restores persisted `{ role, content }` messages from localStorage safely.
 * Returns `[WELCOME_MESSAGE]` when no valid history exists or data is corrupted.
 */
const loadSavedMessages = (storageKey) => {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return [WELCOME_MESSAGE]
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      localStorage.removeItem(storageKey)
      return [WELCOME_MESSAGE]
    }

    const restored = parsed
      .filter(
        (m) =>
          m &&
          typeof m === 'object' &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0
      )
      .map((m, idx) => ({
        id: `restored-${idx}-${m.role}`,
        role: m.role,
        content: m.content,
      }))

    return restored.length > 0 ? [WELCOME_MESSAGE, ...restored] : [WELCOME_MESSAGE]
  } catch {
    try {
      localStorage.removeItem(storageKey)
    } catch {
      // Ignore storage errors
    }
    return [WELCOME_MESSAGE]
  }
}

/**
 * Persists conversation messages in `{ role, content }` format without
 * temporary welcome, loading, or error states.
 */
const persistMessages = (storageKey, messages) => {
  try {
    const serializable = messages
      .filter(
        (m) =>
          !m.isWelcome &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0
      )
      .map((m) => ({
        role: m.role,
        content: m.content,
      }))

    if (serializable.length === 0) {
      localStorage.removeItem(storageKey)
    } else {
      localStorage.setItem(storageKey, JSON.stringify(serializable))
    }
  } catch {
    // Ignore quota or storage access errors
  }
}

const STARTER_PROMPTS = [
  'Explain Python variables with an example',
  'What is the difference between a list and a tuple?',
  'How do for loops and range() work in Python?',
  'Explain == vs is in Python',
]

/**
 * Unescapes unnecessary backslashes before Markdown markers in prose only.
 * Never called on fenced code blocks or inline code spans, and leaves
 * legitimate Python escape sequences (e.g. \n, \t, \d, \s) untouched.
 */
const unescapeMarkdownProse = (text) =>
  text.replace(/\\([`*_{}[\]()#+\-.!|>~])/g, '$1')

/**
 * Unescapes Markdown markers only outside inline code spans (`...`) on a line.
 */
const unescapeMarkdownLineOutsideCode = (line) =>
  line
    .split(/(`[^`]+`)/g)
    .map((part) =>
      part.startsWith('`') && part.endsWith('`') && part.length > 2
        ? part
        : unescapeMarkdownProse(part)
    )
    .join('')

/**
 * Renders inline Markdown within a single prose line:
 * inline code (`...`), bold (**...**), and italic (*...* or _..._).
 * Inline code spans are preserved verbatim without unescaping.
 */
const renderInlineMarkdown = (text, keyPrefix) => {
  if (!text) return null

  const codeParts = text.split(/(`[^`]+`)/g)
  return codeParts.map((part, cIdx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={`${keyPrefix}-c-${cIdx}`} className="tutor-msg__inline-code">
          {part.slice(1, -1)}
        </code>
      )
    }

    const cleaned = unescapeMarkdownProse(part)
    const tokenRegex = /(\*\*\*[^*]+?\*\*\*|\*\*[^*]+?\*\*|\*[^*\n]+?\*|(?<![\w])_[^_\n]+?_(?![\w]))/g
    const tokens = cleaned.split(tokenRegex)

    return tokens.map((tok, tIdx) => {
      const k = `${keyPrefix}-t-${cIdx}-${tIdx}`
      if (tok.startsWith('***') && tok.endsWith('***') && tok.length > 6) {
        return <strong key={k}><em>{tok.slice(3, -3)}</em></strong>
      }
      if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
        return <strong key={k}>{tok.slice(2, -2)}</strong>
      }
      if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
        return <em key={k}>{tok.slice(1, -1)}</em>
      }
      if (tok.startsWith('_') && tok.endsWith('_') && tok.length > 2) {
        return <em key={k}>{tok.slice(1, -1)}</em>
      }
      return <span key={k}>{tok}</span>
    })
  })
}

/**
 * Renders a prose segment (outside fenced code blocks) into structured
 * headings, lists, blockquotes, tables, horizontal rules, and paragraphs.
 */
const renderProseBlocks = (segment, segIdx) => {
  const lines = segment.split('\n')
  const elements = []
  let i = 0
  let blockKey = 0

  while (i < lines.length) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    if (!trimmed) {
      i++
      continue
    }

    // Unescape Markdown markers outside inline code spans for block & list parsing
    const blockLine = unescapeMarkdownLineOutsideCode(trimmed)

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(blockLine)) {
      elements.push(<hr key={`${segIdx}-${blockKey++}`} className="tutor-msg__hr" />)
      i++
      continue
    }

    // Headings (# to ####)
    const headingMatch = blockLine.match(/^(#{1,4})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const contentText = headingMatch[2]
      const k = `${segIdx}-${blockKey++}`
      const Tag = level === 1 ? 'h2' : level === 2 ? 'h3' : level === 3 ? 'h4' : 'h5'
      elements.push(
        <Tag key={k} className={`tutor-msg__heading tutor-msg__heading--${level}`}>
          {renderInlineMarkdown(contentText, k)}
        </Tag>
      )
      i++
      continue
    }

    // Markdown table
    if (
      blockLine.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|[\s:|-]+\|/.test(unescapeMarkdownLineOutsideCode(lines[i + 1].trim()))
    ) {
      const tableLines = []
      while (i < lines.length && unescapeMarkdownLineOutsideCode(lines[i].trim()).startsWith('|')) {
        tableLines.push(lines[i].trim())
        i++
      }
      const rows = tableLines.filter((l) => !/^\|[\s:|-]+\|$/.test(unescapeMarkdownLineOutsideCode(l)))
      const k = `${segIdx}-${blockKey++}`
      elements.push(
        <div key={k} className="tutor-msg__table-wrap">
          <table className="tutor-msg__table">
            <tbody>
              {rows.map((row, ri) => {
                const cells = row
                  .split('|')
                  .slice(1, -1)
                return (
                  <tr key={`${k}-r-${ri}`}>
                    {cells.map((cell, ci) =>
                      ri === 0 ? (
                        <th key={`${k}-c-${ri}-${ci}`}>{renderInlineMarkdown(cell.trim(), `${k}-h-${ci}`)}</th>
                      ) : (
                        <td key={`${k}-c-${ri}-${ci}`}>{renderInlineMarkdown(cell.trim(), `${k}-d-${ri}-${ci}`)}</td>
                      )
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )
      continue
    }

    // Blockquote
    if (/^>\s?/.test(blockLine)) {
      const quoteLines = []
      while (i < lines.length && /^>\s?/.test(unescapeMarkdownLineOutsideCode(lines[i].trim()))) {
        quoteLines.push(unescapeMarkdownLineOutsideCode(lines[i].trim()).replace(/^>\s?/, ''))
        i++
      }
      const k = `${segIdx}-${blockKey++}`
      elements.push(
        <blockquote key={k} className="tutor-msg__quote">
          {quoteLines.map((ql, qi) => (
            <p key={`${k}-q-${qi}`} className="tutor-msg__p">
              {renderInlineMarkdown(ql, `${k}-q-${qi}`)}
            </p>
          ))}
        </blockquote>
      )
      continue
    }

    // Unordered bullet list
    if (/^[-*+]\s+/.test(blockLine)) {
      const items = []
      while (i < lines.length && /^[-*+]\s+/.test(unescapeMarkdownLineOutsideCode(lines[i].trim()))) {
        items.push(unescapeMarkdownLineOutsideCode(lines[i].trim()).replace(/^[-*+]\s+/, ''))
        i++
      }
      const k = `${segIdx}-${blockKey++}`
      elements.push(
        <ul key={k} className="tutor-msg__list">
          {items.map((item, li) => (
            <li key={`${k}-li-${li}`}>{renderInlineMarkdown(item, `${k}-li-${li}`)}</li>
          ))}
        </ul>
      )
      continue
    }

    // Ordered numbered list
    if (/^\d+\.\s+/.test(blockLine)) {
      const items = []
      while (i < lines.length && /^\d+\.\s+/.test(unescapeMarkdownLineOutsideCode(lines[i].trim()))) {
        items.push(unescapeMarkdownLineOutsideCode(lines[i].trim()).replace(/^\d+\.\s+/, ''))
        i++
      }
      const k = `${segIdx}-${blockKey++}`
      elements.push(
        <ol key={k} className="tutor-msg__list tutor-msg__list--ordered">
          {items.map((item, li) => (
            <li key={`${k}-ol-${li}`}>{renderInlineMarkdown(item, `${k}-ol-${li}`)}</li>
          ))}
        </ol>
      )
      continue
    }

    // Paragraph (preserve line breaks within contiguous prose lines)
    const k = `${segIdx}-${blockKey++}`
    elements.push(
      <p key={k} className="tutor-msg__p">
        {renderInlineMarkdown(rawLine, k)}
      </p>
    )
    i++
  }

  return elements
}

/**
 * Formats message text cleanly with support for Markdown headings, bold/italic,
 * lists, blockquotes, tables, inline code, and fenced code blocks (```),
 * while unescaping spurious backslashes before Markdown markers in prose only.
 */
export const FormattedMessage = ({ content }) => {
  if (!content) return null

  const segments = content.split(/(```[\s\S]*?```)/g)

  return (
    <div className="tutor-msg__text">
      {segments.map((segment, idx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3)
          const firstNewline = inner.indexOf('\n')
          const code = firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner
          return (
            <pre key={idx} className="tutor-msg__code">
              <code>{code.trimEnd()}</code>
            </pre>
          )
        }

        return renderProseBlocks(segment, idx)
      })}
    </div>
  )
}

/**
 * AITutorPage — /ai-tutor
 *
 * Interactive AI Tutor chat interface backed by Spring Boot `POST /api/chat`.
 * Maintains `{ role: 'user' | 'assistant', content: '...' }` history in state
 * and passes the latest conversation history with every new message.
 */

const AITutorPage = () => {
  const navigate = useNavigate()

  const [conversations, setConversations] = useState(() =>
    loadConversations()
  )

  const [activeChatId, setActiveChatId] = useState(() => {
    const saved = loadConversations()
    return saved[0]?.id ?? null
  })

  const [messages, setMessages] = useState(() => {
    const saved = loadConversations()
    const active = saved[0]

    return active
      ? [
        WELCOME_MESSAGE,
        ...active.messages.map((message, index) => ({
          ...message,
          id: `restored-${index}`,
        })),
      ]
      : [WELCOME_MESSAGE]
  })

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const abortControllerRef = useRef(null)
  const activeChatIdRef = useRef(activeChatId)

  activeChatIdRef.current = activeChatId

  useEffect(() => {
    saveConversations(conversations)
  }, [conversations])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])


  const hasConversation = messages.some((m) => !m.isWelcome)



  const handleNewChat = () => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null

    const newChat = createNewConversation()

    activeChatIdRef.current = newChat.id
    setActiveChatId(newChat.id)
    setConversations((prev) => [newChat, ...prev])
    setMessages([WELCOME_MESSAGE])
    setInput('')
    setError('')
    setLoading(false)
    setSidebarOpen(false)
    inputRef.current?.focus()
  }

  const handleSwitchChat = (chatId) => {
    if (chatId === activeChatIdRef.current) {
      setSidebarOpen(false)
      return
    }

    abortControllerRef.current?.abort()
    abortControllerRef.current = null

    const selectedChat = conversations.find(
      (chat) => chat.id === chatId
    )

    if (!selectedChat) return

    activeChatIdRef.current = chatId
    setActiveChatId(chatId)

    setMessages([
      WELCOME_MESSAGE,
      ...selectedChat.messages.map((message, index) => ({
        ...message,
        id: `restored-${chatId}-${index}`,
      })),
    ])

    setInput('')
    setError('')
    setLoading(false)
    setSidebarOpen(false)
  }

  const handleDeleteChat = (chatId) => {
    const remainingChats = conversations.filter(
      (chat) => chat.id !== chatId
    )

    if (chatId === activeChatIdRef.current) {
      abortControllerRef.current?.abort()
      abortControllerRef.current = null

      const nextChat = remainingChats[0] || null

      activeChatIdRef.current = nextChat?.id ?? null
      setActiveChatId(nextChat?.id ?? null)

      setMessages(
        nextChat
          ? [
            WELCOME_MESSAGE,
            ...nextChat.messages.map((message, index) => ({
              ...message,
              id: `restored-${nextChat.id}-${index}`,
            })),
          ]
          : [WELCOME_MESSAGE]
      )

      setLoading(false)
      setInput('')
      setError('')
    }

    setConversations(remainingChats)
  }

  const handleSend = async (overrideText) => {
    const trimmed = (overrideText ?? input).trim()
    if (!trimmed || loading) return

    setError('')
    if (overrideText == null) setInput('')

    // Ensure this message belongs to a conversation.
    let chatId = activeChatIdRef.current

    if (!chatId) {
      const newChat = createNewConversation()
      chatId = newChat.id
      activeChatIdRef.current = chatId
      setActiveChatId(chatId)
      setConversations((prev) => [newChat, ...prev])
    }

    const historyPayload = messages
      .filter((m) => !m.isWelcome)
      .map(({ role, content }) => ({ role, content }))

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    }

    setMessages((prev) => [...prev, userMsg])

    setConversations((prev) => {
      const existing = prev.find((chat) => chat.id === chatId)
      const updatedChat = {
        ...(existing || createNewConversation()),
        id: chatId,
        title:
          existing && existing.messages.length > 0
            ? existing.title
            : trimmed.slice(0, 40),
        messages: [...(existing?.messages || []), {
          role: 'user',
          content: trimmed,
        }],
        updatedAt: Date.now(),
      }

      return [
        updatedChat,
        ...prev.filter((chat) => chat.id !== chatId),
      ]
    })

    const controller = new AbortController()
    abortControllerRef.current = controller
    setLoading(true)

    try {
      const data = await sendChatMessage(trimmed, historyPayload, {
        signal: controller.signal,
      })

      // Ignore responses belonging to a chat that is no longer active.
      if (
        controller.signal.aborted ||
        activeChatIdRef.current !== chatId
      ) {
        return
      }

      const replyText =
        typeof data?.reply === 'string' && data.reply.trim()
          ? data.reply.trim()
          : 'I received an empty response. Please try asking again.'

      const assistantMsg = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: replyText,
      }

      setMessages((prev) => [...prev, assistantMsg])

      setConversations((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
              ...chat,
              messages: [
                ...chat.messages,
                { role: 'assistant', content: replyText },
              ],
              updatedAt: Date.now(),
            }
            : chat
        )
      )
    } catch (err) {
      if (err?.name === 'AbortError') {
        setMessages((prev) => prev.filter((m) => m.id !== userMsg.id))
        setConversations((prev) =>
          prev.map((chat) =>
            chat.id === chatId
              ? {
                ...chat,
                messages: chat.messages.filter(
                  (m) => !(m.role === 'user' && m.content === trimmed)
                ),
              }
              : chat
          )
        )
      } else if (activeChatIdRef.current === chatId) {
        setMessages((prev) => prev.filter((m) => m.id !== userMsg.id))
        setConversations((prev) =>
          prev.map((chat) =>
            chat.id === chatId
              ? {
                ...chat,
                messages: chat.messages.filter(
                  (m) => !(m.role === 'user' && m.content === trimmed)
                ),
              }
              : chat
          )
        )

        if (overrideText == null) setInput(trimmed)

        setError(
          err?.message ||
          'Unable to reach the AI Tutor service. Please make sure the Spring Boot backend is running and try again.'
        )
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
        setLoading(false)
        inputRef.current?.focus()
      }
    }
  }

  const handleStopGenerating = () => {
    const controller = abortControllerRef.current

    if (!controller) return

    // Abort the current AI request.
    controller.abort()

    // Immediately update the UI.
    abortControllerRef.current = null
    setLoading(false)

    // Return focus to the input.
    inputRef.current?.focus()
  }
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleClear = () => {
    if (loading) return

    setMessages([WELCOME_MESSAGE])
    setConversations((prev) =>
      prev.map((chat) =>
        chat.id === activeChatId
          ? {
            ...chat,
            title: 'New Chat',
            messages: [],
            updatedAt: Date.now(),
          }
          : chat
      )
    )
    setError('')
    setInput('')
    inputRef.current?.focus()
  }



  return (
    <DashboardLayout pageTitle="AI Tutor">
      <div className="tutor-page">
        {/* Top bar */}
        <div className="tutor-page__header">
          <div className="tutor-page__title-group">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => navigate('/dashboard')}
              aria-label="Back to Dashboard"
            >
              <TbArrowLeft size={16} aria-hidden="true" />
              Back
            </button>

            <div>
              <h1 className="tutor-page__title">
                <span className="tutor-page__title-icon" aria-hidden="true">
                  <TbBrain size={20} />
                </span>
                Learnova AI Tutor
              </h1>
              <p className="tutor-page__subtitle">
                Step-by-step Python help powered by your Learnova tutor assistant
              </p>
            </div>
          </div>

          <div className="tutor-page__actions">
            <span className="badge">
              <TbSparkles size={12} aria-hidden="true" />
              24/7 Tutor
            </span>

            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              aria-label="Toggle conversation history"
            >
              History
            </button>

            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={handleClear}
              disabled={!hasConversation || loading}
              aria-label="Clear conversation"
            >
              <TbTrash size={15} aria-hidden="true" />
              Clear Chat
            </button>
          </div>
        </div>

        {/* Chat workspace */}
        <div className="tutor-workspace">
          {/* Conversation sidebar */}
          <aside
            className={`tutor-sidebar ${sidebarOpen ? 'tutor-sidebar--open' : ''}`}
            aria-label="Conversation history"
          >
            <div className="tutor-sidebar__header">
              <h2>My Conversations</h2>

              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={handleNewChat}
              >
                + New Chat
              </button>
            </div>

            <div className="tutor-sidebar__list">
              {conversations.length === 0 ? (
                <p className="tutor-sidebar__empty">
                  No conversations yet. Start a new chat!
                </p>
              ) : (
                conversations.map((chat) => (
                  <div
                    key={chat.id}
                    className={`tutor-sidebar__item ${chat.id === activeChatId
                      ? 'tutor-sidebar__item--active'
                      : ''
                      }`}
                  >
                    <button
                      type="button"
                      className="tutor-sidebar__select"
                      onClick={() => handleSwitchChat(chat.id)}
                    >
                      <span className="tutor-sidebar__chat-title">
                        {chat.title || 'New Chat'}
                      </span>

                      <span className="tutor-sidebar__chat-date">
                        {new Date(chat.updatedAt).toLocaleDateString()}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="tutor-sidebar__delete"
                      onClick={() => handleDeleteChat(chat.id)}
                      aria-label={`Delete ${chat.title || 'conversation'}`}
                      title="Delete conversation"
                    >
                      <TbTrash size={15} aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </aside>

          {/* Main chat */}
          <section className="tutor-chat" aria-label="AI Tutor conversation">
            <div className="tutor-chat__messages" role="log" aria-live="polite">
              {messages.map((msg) => {
                const isUser = msg.role === 'user'

                return (
                  <div
                    key={msg.id}
                    className={`tutor-msg ${isUser
                      ? 'tutor-msg--user'
                      : 'tutor-msg--assistant'
                      }`}
                  >
                    <div className="tutor-msg__avatar" aria-hidden="true">
                      {isUser ? <TbUser size={16} /> : <TbBrain size={16} />}
                    </div>

                    <div className="tutor-msg__bubble">
                      <span className="tutor-msg__sender">
                        {isUser ? 'You' : 'Learnova AI Tutor'}
                      </span>
                      <FormattedMessage content={msg.content} />
                    </div>
                  </div>
                )
              })}

              {/* Starter suggestions */}
              {!hasConversation && !loading && (
                <div className="tutor-starters" aria-label="Suggested questions">
                  <p className="tutor-starters__label">Try asking:</p>

                  <div className="tutor-starters__list">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="tutor-starters__chip"
                        onClick={() => handleSend(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Loading indicator */}
              {loading && (
                <div
                  className="tutor-msg tutor-msg--assistant"
                  role="status"
                  aria-label="AI Tutor is thinking"
                >
                  <div className="tutor-msg__avatar" aria-hidden="true">
                    <TbBrain size={16} />
                  </div>

                  <div className="tutor-msg__bubble tutor-msg__bubble--loading">
                    <TbLoader2
                      size={16}
                      className="asmt-intro__spinner"
                      aria-hidden="true"
                    />
                    <span>Learnova AI Tutor is thinking…</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Error banner */}
            {error && (
              <div className="tutor-chat__error" role="alert">
                <TbAlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* Input bar */}
            <form
              className="tutor-input-bar"
              onSubmit={(e) => {
                e.preventDefault()
                handleSend()
              }}
            >
              <textarea
                ref={inputRef}
                id="ai-tutor-input"
                className="tutor-input-bar__field"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a Python question… (Press Enter to send, Shift+Enter for new line)"
                aria-label="Message to Learnova AI Tutor"
                disabled={loading}
                maxLength={4000}
              />

              {loading ? (
                <button
                  type="button"
                  className="btn btn--secondary btn--md tutor-input-bar__send"
                  onClick={handleStopGenerating}
                >
                  Stop
                </button>
              ) : (
                <button
                  type="submit"
                  id="ai-tutor-send-btn"
                  className="btn btn--primary btn--md tutor-input-bar__send"
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <TbSend size={18} aria-hidden="true" />
                  <span>Send</span>
                </button>
              )}
            </form>
          </section>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AITutorPage;