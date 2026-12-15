import SendOutlinedIcon from '@mui/icons-material/SendOutlined'
import { Link } from 'react-router-dom'
import type { Conversation, Screenshot } from './dm-conversations'

function Attachment({ name }: { name: string }) {
  return (
    <div className="dm-attachment">
      <span className="dm-attachment-icon" aria-hidden="true">FILE</span>
      <span>📎 Attachment: {name}</span>
    </div>
  )
}

// Doorgestuurde screenshot van een andere chat, als klein telefoonscherm.
function ScreenshotCard({ shot }: { shot: Screenshot }) {
  return (
    <figure className={`dm-screenshot${shot.dark ? ' dark' : ''}`} aria-label={`Screenshot of a chat with ${shot.with}`}>
      <figcaption className="dm-screenshot-header">
        <span className="dm-avatar">{shot.with.slice(0, 2).toUpperCase()}</span>
        <strong>{shot.with}</strong>
      </figcaption>
      <div className="dm-screenshot-date">{shot.date}</div>
      {shot.messages.map((m, i) => (
        <div className={`dm-message ${m.sender}`} key={i}>
          {m.attachment ? <Attachment name={m.text} /> : m.text}
        </div>
      ))}
    </figure>
  )
}

function DMConversation({ conversation }: { conversation: Conversation }) {
  const profileUrl = `/sandbox/instagram/profile/${conversation.username}`
  return (
    <main className="dm-chat">
      <header className="dm-chat-header">
        <div className="dm-avatar">{conversation.initials}</div>
        <div>
          <Link to={profileUrl}><strong>{conversation.name}</strong></Link>
          <p>@{conversation.username}</p>
        </div>
      </header>

      <section className="dm-messages" aria-label={`Conversation with ${conversation.name}`}>
        <div className="dm-profile">
          <div className="dm-avatar">{conversation.initials}</div>
          <Link to={profileUrl}><strong>{conversation.name}</strong></Link>
          <p>@{conversation.username} · Instagram</p>
        </div>

        {conversation.days.map((day, dayIndex) => (
          <div className="dm-message-day" key={`${day.date}-${dayIndex}`}>
            <div className="dm-date">{day.date}</div>
            {day.messages.map((message, index) => (
              <div className={`dm-message ${message.sender}${message.screenshot ? ' has-screenshot' : ''}`} key={index}>
                {message.screenshot ? (
                  <ScreenshotCard shot={message.screenshot} />
                ) : message.attachment ? (
                  <Attachment name={message.text} />
                ) : (
                  message.text
                )}
              </div>
            ))}
          </div>
        ))}
      </section>

      <div className="dm-reply" aria-label="Message composer">
        <span>Message...</span>
        <SendOutlinedIcon aria-label="Send message" />
      </div>
    </main>
  )
}

export default DMConversation
