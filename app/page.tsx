'use client'
import { useState, useRef, useEffect } from 'react'
import { Send, Moon, Sun, Trash2, Bot, User } from 'lucide-react'
import ChatMessage from '../components/ChatMessage'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

// Simulated AI responses
const aiResponses = [
  "I'd be happy to help you with that! Here's what I think:\n\n**Key Points:**\n- First, consider the main objective\n- Break down the problem into smaller parts\n- Test your solution incrementally\n\n```javascript\nconst solution = () => {\n  console.log('Hello World!');\n  return 'Success';\n};\n```\n\nLet me know if you need more details!",
  "Great question! Here's a comprehensive answer:\n\n## Overview\nThis is a common challenge that many developers face.\n\n### Solution\n1. Start with the basics\n2. Build incrementally\n3. Test thoroughly\n\n```python\ndef example():\n    return 'This is how it works'\n```\n\nWould you like me to elaborate on any part?",
  "I understand what you're looking for. Let me explain:\n\n**The Approach:**\n- Analyze the requirements\n- Design the architecture\n- Implement step by step\n\n```typescript\ninterface Example {\n  id: string;\n  name: string;\n}\n\nconst data: Example = {\n  id: '1',\n  name: 'Test'\n};\n```\n\nFeel free to ask follow-up questions!",
]

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const saved = localStorage.getItem('chat-messages')
    if (saved) setMessages(JSON.parse(saved))
  }, [])

  useEffect(() => {
    localStorage.setItem('chat-messages', JSON.stringify(messages))
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const simulateStreaming = async (text: string, messageId: string) => {
    for (let i = 0; i <= text.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 15))
      setMessages(prev => prev.map(m => 
        m.id === messageId ? { ...m, content: text.slice(0, i) } : m
      ))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    const aiMessageId = (Date.now() + 1).toString()
    const aiMessage: Message = { id: aiMessageId, role: 'assistant', content: '' }
    setMessages(prev => [...prev, aiMessage])

    await new Promise(resolve => setTimeout(resolve, 500))
    const response = aiResponses[Math.floor(Math.random() * aiResponses.length)]
    await simulateStreaming(response, aiMessageId)
    setIsLoading(false)
  }

  const clearChat = () => {
    setMessages([])
    localStorage.removeItem('chat-messages')
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700 bg-white dark:bg-gray-800">
          <div className="flex items-center gap-2">
            <Bot className="text-indigo-500" size={28} />
            <h1 className="text-xl font-bold dark:text-white">AI Chat</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={clearChat} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
              <Trash2 size={20} />
            </button>
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* Messages */}
        <main className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
              <Bot size={48} className="mb-4 text-indigo-500" />
              <p className="text-lg">How can I help you today?</p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto py-4">
              {messages.map(message => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isLoading && messages[messages.length - 1]?.content === '' && (
                <div className="flex gap-3 p-4">
                  <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center">
                    <Bot size={18} className="text-white" />
                  </div>
                  <div className="typing-indicator flex gap-1 items-center">
                    <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </main>

        {/* Input */}
        <footer className="border-t dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-4 py-3 rounded-xl border dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-4 py-3 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={20} />
            </button>
          </form>
        </footer>
      </div>
    </div>
  )
}
