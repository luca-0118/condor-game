import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import PushPinIcon from '@mui/icons-material/PushPin'
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined'
import SearchIcon from '@mui/icons-material/Search'
import DMConversation from './DMConversation'
import { ingelogdAccount } from './accounts'
import InstaSidebar from './InstaSidebar'
import './insta-dm.css'

function InstaDM() {
  // InstaBewaker laat deze pagina alleen zien als je bent ingelogd
  const account = ingelogdAccount()!
  // Vastgepinde gesprekken: start met `pinned: true` uit de data, daarna zelf aan/uit te zetten.
  // Bewaard per account tot het tabblad sluit, zodat de herlaadknop van de sandbox ze niet wist.
  const pinSleutel = `insta-pins-${account.gebruikersnaam}`
  const [pinned, setPinned] = useState<string[]>(() => {
    const opgeslagen = sessionStorage.getItem(pinSleutel)
    return opgeslagen ? (JSON.parse(opgeslagen) as string[]) : account.berichten.filter((c) => c.pinned).map((c) => c.id)
  })
  const togglePin = (id: string) => {
    const nieuw = pinned.includes(id) ? pinned.filter((p) => p !== id) : [...pinned, id]
    setPinned(nieuw)
    sessionStorage.setItem(pinSleutel, JSON.stringify(nieuw))
  }
  // sort is stabiel: binnen vastgepind / niet vastgepind blijft de datumvolgorde staan
  const conversations = [...account.berichten].sort(
    (a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id)),
  )
  const [selectedId, setSelectedId] = useState(conversations[0]?.id)
  const [zoek, setZoek] = useState('')
  const term = zoek.trim().toLowerCase()
  const zichtbaar = term
    ? conversations.filter((c) => c.name.toLowerCase().includes(term) || c.username.toLowerCase().includes(term))
    : conversations
  const selectedConversation = conversations.find((conversation) => conversation.id === selectedId)

  return (
    <div className="insta insta-dm">
      <div className="dm-layout">
        <InstaSidebar />

        <section className="dm-list">
          <header className="dm-header">
            <button className="dm-user" type="button">
              <span>
                <strong>{account.naam}</strong>
                <small>@{account.gebruikersnaam}</small>
              </span>
              <KeyboardArrowDownIcon />
            </button>
            <CreateOutlinedIcon className="dm-compose" aria-label="New message" />
          </header>

          <div className="dm-search">
            <SearchIcon />
            <input
              type="search"
              placeholder="Search"
              aria-label="Search messages"
              value={zoek}
              onChange={(e) => setZoek(e.target.value)}
            />
          </div>

          <div className="dm-note">
            <span className="dm-note-bubble">What's new...</span>
            <div className="dm-avatar sofia-avatar"><AddIcon /></div>
            <p>Your note</p>
          </div>

          <div className="dm-tabs">
            <strong>Messages</strong>
            <a href="#">Requests</a>
          </div>

          <div className="dm-conversations">
            {term && zichtbaar.length === 0 && <p className="dm-geen">No results.</p>}
            {zichtbaar.map((conversation) => {
              const selected = conversation.id === selectedId
              const isPinned = pinned.includes(conversation.id)
              return (
                <div className={`dm-row${isPinned ? ' pinned' : ''}`} key={conversation.id}>
                  <button
                    className={`dm-conversation${selected ? ' selected' : ''}`}
                    type="button"
                    aria-current={selected ? 'true' : undefined}
                    onClick={() => setSelectedId(conversation.id)}
                  >
                    <div className="dm-avatar">{conversation.initials}</div>
                    <div className="dm-info">
                      <strong>{conversation.name}</strong>
                      <p>{conversation.preview}</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="dm-pin"
                    aria-pressed={isPinned}
                    aria-label={isPinned ? `Unpin ${conversation.name}` : `Pin ${conversation.name}`}
                    title={isPinned ? 'Unpin' : 'Pin'}
                    onClick={() => togglePin(conversation.id)}
                  >
                    {isPinned ? <PushPinIcon /> : <PushPinOutlinedIcon />}
                  </button>
                </div>
              )
            })}
          </div>
        </section>

        {selectedConversation ? (
          <DMConversation key={selectedConversation.id} conversation={selectedConversation} />
        ) : (
          <main className="dm-no-conversation">No conversations yet.</main>
        )}
      </div>
    </div>
  )
}

export default InstaDM
