import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { getMyConversations, getMessages, sendMessage } from '../services/api'
import { Send, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Messages() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [messages, setMessages] = useState([])
  const [selectedConv, setSelectedConv] = useState(id || null)
  const [contenu, setContenu] = useState('')
  const messagesEndRef = useRef(null)
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    getMyConversations().then(r => setConversations(r.data))
  }, [])

  useEffect(() => {
    if (!selectedConv) return
    getMessages(selectedConv).then(r => setMessages(r.data))
  }, [selectedConv])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!contenu.trim()) return
    const res = await sendMessage(selectedConv, contenu)
    setMessages(prev => [...prev, res.data])
    setContenu('')
  }

  const currentConv = conversations.find(c => c.id_conversation === Number(selectedConv))
  const interlocuteur = currentConv
    ? (currentConv.id_client === user?.id_user ? currentConv.nom_prestataire : currentConv.nom_client)
    : null

  return (
    <div className="min-h-screen bg-gray-50 pt-16 flex">

      {/* Liste conversations */}
      <aside className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Messages</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-8">Aucune conversation</p>
          ) : (
            conversations.map(conv => {
              const nom = conv.id_client === user?.id_user ? conv.nom_prestataire : conv.nom_client
              const isSelected = conv.id_conversation === Number(selectedConv)
              return (
                <div key={conv.id_conversation}
                  onClick={() => setSelectedConv(conv.id_conversation)}
                  className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${isSelected ? 'bg-blue-50' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-gray-900 text-sm">{nom}</span>
                    {conv.non_lus > 0 && (
                      <span className="bg-blue-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                        {conv.non_lus}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 truncate">{conv.titre_annonce}</p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">{conv.dernier_message || 'Nouvelle conversation'}</p>
                </div>
              )
            })
          )}
        </div>
      </aside>

      {/* Chat */}
      <main className="flex-1 flex flex-col">
        {!selectedConv ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            Sélectionnez une conversation
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-3">
              <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <p className="font-bold text-gray-900 text-sm">{interlocuteur}</p>
                <p className="text-xs text-gray-400">{currentConv?.titre_annonce}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {messages.map(msg => {
                const isMine = msg.id_sender === user?.id_user
                return (
                  <div key={msg.id_message} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
                      isMine ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-white text-gray-900 border border-gray-200 rounded-bl-sm'
                    }`}>
                      <p>{msg.contenu}</p>
                      <p className={`text-xs mt-1 ${isMine ? 'text-blue-200' : 'text-gray-400'}`}>
                        {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-200 flex gap-3">
              <input
                value={contenu}
                onChange={e => setContenu(e.target.value)}
                placeholder="Écrire un message..."
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button type="submit"
                className="w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center transition-colors">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  )
}