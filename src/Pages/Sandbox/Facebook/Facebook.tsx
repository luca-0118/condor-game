import { useEffect, useState } from 'react'
import SearchBar from '../../../components/SearchBar'
import type { SocialUser } from '../../../data/socialUser'
import { loadFacebookUsers } from '../Databases/facebookDatabase'
import emmaPhoto from '../Insta/assets/emma-de-vries.png'
import liamPhoto from '../Insta/assets/liam-jansen.png'
import sofiaPhoto from '../Insta/assets/sofia-vale.png'
import sofiaTravelPhoto from '../Insta/assets/posts/sofia-portrait.png'
import FacebookProfiel from './facebook-profiel'
import FacebookTemporaryProfile from './FacebookTemporaryProfile'
import FacebookSearch from './facebook-search'
import './Facebook.css'

type Page = 'home' | 'profile' | 'search' | 'search-profile'

interface PostData {
  id: number
  author: string
  authorAvatar: string
  time: string
  text: string
  image: string
  imageAlt: string
}

// Placeholder user shown in the left menu and the composer.
const USER = { firstName: 'First', fullName: 'First Last' }

// Number on the notification badge; the badge is hidden when it is 0.
const NOTIFICATION_COUNT = 0

// Tabs in the top bar; `page` is the page that opens when the tab is clicked.
const NAV_TABS: { id: string; label: string; icon: string; page?: Page }[] = [
  { id: 'home', label: 'Home', icon: '🏠', page: 'home' },
  { id: 'video', label: 'Video', icon: '🎬' },
  { id: 'friends', label: 'Friends', icon: '👥' },
  { id: 'marketplace', label: 'Marketplace', icon: '🏪' },
  { id: 'gaming', label: 'Gaming', icon: '🎮' },
]

// Entries in the left menu.
const SIDEBAR_ITEMS: { label: string; icon: string }[] = [
  { label: 'Meta AI', icon: '✨' },
  { label: 'Friends', icon: '👥' },
  { label: 'Memories', icon: '🕒' },
  { label: 'Saved', icon: '🔖' },
  { label: 'Groups', icon: '🫂' },
  { label: 'Reels', icon: '🎞️' },
  { label: 'Marketplace', icon: '🏪' },
  { label: 'Feeds', icon: '📊' },
]

// Tabs above the feed.
const FEED_TABS: { id: string; label: string }[] = [
  { id: 'foryou', label: 'For you' },
  { id: 'following', label: 'Following' },
]

const INITIAL_POSTS: PostData[] = [
  {
    id: 1,
    author: 'Sofia Vale',
    authorAvatar: sofiaPhoto,
    time: '2h',
    text: 'Chasing the last light along the Amalfi Coast 📸',
    image: sofiaTravelPhoto,
    imageAlt: 'Sofia photographing the sunset over the Amalfi Coast.',
  },
  {
    id: 2,
    author: 'Liam Jansen',
    authorAvatar: liamPhoto,
    time: '4h',
    text: 'Back on the pitch ⚽',
    image: liamPhoto,
    imageAlt: 'Liam in an orange football shirt.',
  },
  {
    id: 3,
    author: 'Emma de Vries',
    authorAvatar: emmaPhoto,
    time: '6h',
    text: 'A little studio time 🎨',
    image: emmaPhoto,
    imageAlt: 'Emma in her art studio.',
  },
]

// Placeholder ads and contacts for the right column.
const ADS: { id: number; title: string; domain: string }[] = [
  { id: 1, title: 'Ad title', domain: 'example.com' },
  { id: 2, title: 'Ad title', domain: 'example.com' },
]
const CONTACTS: string[] = ['Meta AI', 'Contact name']

// One tab in the top bar.
function NavTab({
  label,
  icon,
  active,
  onClick,
}: {
  label: string
  icon: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      className={`nav-tab${active ? ' nav-tab--active' : ''}`}
      aria-label={label}
      onClick={onClick}
    >
      {icon}
    </button>
  )
}

// Top bar with logo, tabs and account buttons; `onNavigate` switches between the feed and the profile.
function TopBar({
  onNavigate,
  searchOpen,
  onSearchClick,
  users,
  usersLoading,
  databaseError,
  onSelectUser,
  onSearch,
}: {
  onNavigate: (page: Page) => void
  searchOpen: boolean
  onSearchClick: () => void
  users: SocialUser[]
  usersLoading: boolean
  databaseError: string | null
  onSelectUser: (user: SocialUser) => void
  onSearch: (query: string) => void
}) {
  const [activeTab, setActiveTab] = useState('home')

  return (
    <header className="topbar">
      <div className="topbar__left">
        {!searchOpen && (
          <a
            className="logo"
            href="#"
            aria-label="Home"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('home')
            }}
          >
            f
          </a>
        )}
        <div
          className={`facebook-search${searchOpen ? ' facebook-search--open' : ''}`}
          onClick={() => {
            if (!searchOpen) onSearchClick()
          }}
        >
          <SearchBar
            users={users}
            placeholder="Search Facebook"
            onSelect={onSelectUser}
            onSearch={(query) => {
              if (document.activeElement instanceof HTMLInputElement) {
                document.activeElement.blur()
              }
              onSearch(query)
            }}
          />
          {searchOpen && usersLoading && (
            <p className="facebook-search__status" role="status">Loading search data…</p>
          )}
          {searchOpen && databaseError && (
            <p className="facebook-search__status" role="alert">
              Could not load search data: {databaseError}
            </p>
          )}
        </div>
      </div>

      <nav className="topbar__nav" aria-label="Main navigation">
        {NAV_TABS.map((tab) => (
          <NavTab
            key={tab.id}
            label={tab.label}
            icon={tab.icon}
            active={activeTab === tab.id}
            onClick={() => {
              setActiveTab(tab.id)
              if (tab.page) onNavigate(tab.page)
            }}
          />
        ))}
      </nav>

      <div className="topbar__right">
        <button className="icon-btn" aria-label="Menu">⋮⋮⋮</button>
        <button className="icon-btn" aria-label="Messenger">💬</button>
        <button className="icon-btn icon-btn--badge" aria-label="Notifications">
          🔔
          {NOTIFICATION_COUNT > 0 && <span className="badge">{NOTIFICATION_COUNT}</span>}
        </button>
        <button
          className="avatar avatar--md"
          aria-label="Profile"
          onClick={() => onNavigate('profile')}
        />
      </div>
    </header>
  )
}

// One row in the left menu.
function SidebarItem({ label, icon }: { label: string; icon: string }) {
  return (
    <a className="sidebar__item" href="#">
      <span className="sidebar__icon">{icon}</span>
      {label}
    </a>
  )
}

// Left column: the user and the menu entries.
function LeftSidebar() {
  return (
    <aside className="sidebar sidebar--left">
      <a className="sidebar__item" href="#">
        <span className="avatar avatar--sm" />
        {USER.fullName}
      </a>
      {SIDEBAR_ITEMS.map((item) => (
        <SidebarItem key={item.label} label={item.label} icon={item.icon} />
      ))}
    </aside>
  )
}

// A single feed post with placeholder content.
function Post({ post, onDismiss }: { post: PostData; onDismiss: (id: number) => void }) {
  return (
    <article className="card post">
      <header className="post__header">
        <span className="avatar avatar--md post__avatar">
          <img src={post.authorAvatar} alt="" />
        </span>
        <div className="post__meta">
          <strong className="post__author">{post.author}</strong>
          <a className="post__follow" href="#">Follow</a>
          <span className="post__time">{post.time}</span>
        </div>
        <button className="icon-btn icon-btn--plain" aria-label="More options">•••</button>
        <button
          className="icon-btn icon-btn--plain"
          aria-label="Close"
          onClick={() => onDismiss(post.id)}
        >
          ✕
        </button>
      </header>
      <p className="post__text">{post.text}</p>
      <img className="post__media post__media--image" src={post.image} alt={post.imageAlt} />
    </article>
  )
}

// Center column: tabs, composer, story prompt and posts.
function Feed() {
  const [tab, setTab] = useState('foryou')
  const [posts, setPosts] = useState(INITIAL_POSTS)

  // Remove a post from the feed.
  const dismissPost = (id: number) => setPosts((prev) => prev.filter((p) => p.id !== id))

  return (
    <main className="feed">
      <div className="feed__tabs">
        {FEED_TABS.map((t) => (
          <button
            key={t.id}
            className={`feed__tab${tab === t.id ? ' feed__tab--active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section className="card composer">
        <span className="avatar avatar--md" />
        <button className="composer__input">What&apos;s on your mind, {USER.firstName}?</button>
        <span className="composer__actions">🎥 🖼️ 😊</span>
      </section>

      <section className="card story-prompt">
        <button className="story-prompt__add">+</button>
        <div>
          <strong>Create story</strong>
          <p>Share a photo or video, or write something</p>
        </div>
      </section>

      {posts.map((post) => (
        <Post key={post.id} post={post} onDismiss={dismissPost} />
      ))}
    </main>
  )
}

// One sponsored ad in the right column.
function Ad({ title, domain }: { title: string; domain: string }) {
  return (
    <a className="ad" href="#">
      <div className="ad__image" />
      <div className="ad__text">
        <strong>{title}</strong>
        <span>{domain}</span>
      </div>
    </a>
  )
}

// One row in the contacts list.
function Contact({ name }: { name: string }) {
  return (
    <a className="contact" href="#">
      <span className="avatar avatar--sm" />
      {name}
    </a>
  )
}

// Right column: sponsored ads and contacts.
function RightSidebar() {
  return (
    <aside className="sidebar sidebar--right">
      <h3 className="sidebar__title">Sponsored</h3>
      {ADS.map((ad) => (
        <Ad key={ad.id} title={ad.title} domain={ad.domain} />
      ))}

      <hr className="divider" />

      <div className="contacts__header">
        <h3 className="sidebar__title">Contacts</h3>
        <span>🔍 •••</span>
      </div>
      {CONTACTS.map((name) => (
        <Contact key={name} name={name} />
      ))}

      <button className="fab" aria-label="New message">✎</button>
    </aside>
  )
}

// The page switches between the feed and the profile without a router.
function Facebook() {
  const [page, setPage] = useState<Page>('home')
  const [searchOpen, setSearchOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<SocialUser | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [users, setUsers] = useState<SocialUser[]>([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [databaseError, setDatabaseError] = useState<string | null>(null)

  useEffect(() => {
    loadFacebookUsers().then(
      (loadedUsers) => {
        setUsers(loadedUsers)
        setUsersLoading(false)
      },
      (error: unknown) => {
        setDatabaseError(
          error instanceof Error ? error.message : 'An unknown database error occurred.',
        )
        setUsersLoading(false)
      },
    )
  }, [])

  return (
    <div className="facebook">
      <TopBar
        onNavigate={setPage}
        searchOpen={searchOpen}
        onSearchClick={() => setSearchOpen((open) => !open)}
        users={users}
        usersLoading={usersLoading}
        databaseError={databaseError}
        onSearch={(query) => {
          setSearchQuery(query)
          setPage('search')
          setSearchOpen(false)
        }}
        onSelectUser={(user) => {
          setSelectedUser(user)
          setPage('search-profile')
          setSearchOpen(false)
        }}
      />
      {page === 'search-profile' && selectedUser ? (
        <FacebookTemporaryProfile user={selectedUser} onBack={() => setPage('home')} />
      ) : page === 'search' ? (
        <FacebookSearch
          query={searchQuery}
          users={users}
          onSelectUser={(user) => {
            setSelectedUser(user)
            setPage('search-profile')
          }}
        />
      ) : page === 'profile' ? (
        <FacebookProfiel />
      ) : (
        <div className="layout">
          <LeftSidebar />
          <Feed />
          <RightSidebar />
        </div>
      )}
    </div>
  )
}

export default Facebook