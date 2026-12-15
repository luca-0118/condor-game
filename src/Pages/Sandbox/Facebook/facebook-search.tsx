import { useState } from 'react'
import type { SocialUser } from '../../../data/socialUser'
import './facebook-search.css'

interface Filter {
  id: string
  label: string
  icon: string
}

// Main filters in the sidebar; the sub filters show up under "People" while it is selected.
const FILTERS: Filter[] = [
  { id: 'all', label: 'All', icon: '🗂️' },
  { id: 'people', label: 'People', icon: '👥' },
  { id: 'reels', label: 'Reels', icon: '🎬' },
  { id: 'marketplace', label: 'Marketplace', icon: '🏪' },
  { id: 'pages', label: 'Pages', icon: '🚩' },
  { id: 'groups', label: 'Groups', icon: '🫂' },
  { id: 'events', label: 'Events', icon: '⭐' },
]

// Sub filters for people search.
const PEOPLE_SUB_FILTERS: { id: string; label: string }[] = [
  { id: 'friends', label: 'Friends' },
  { id: 'city', label: 'City' },
  { id: 'education', label: 'Education' },
  { id: 'work', label: 'Work' },
]

// One main filter with a round icon; the selected one is highlighted.
function FilterButton({
  filter,
  active,
  onClick,
}: {
  filter: Filter
  active: boolean
  onClick: () => void
}) {
  return (
    <button className={`search-filter${active ? ' search-filter--active' : ''}`} onClick={onClick}>
      <span className="search-filter__icon">{filter.icon}</span>
      {filter.label}
    </button>
  )
}

// One sub filter row with a dropdown arrow.
function SubFilterButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="search-sub" onClick={onClick}>
      {label}
      <span className="search-sub__arrow" aria-hidden="true">▾</span>
    </button>
  )
}

// Left sidebar of the search results page; `onFilterChange` and `onSubFilterChange` report the clicks.
function SearchSidebar({
  initialFilter = 'people',
  onFilterChange,
  onSubFilterChange,
}: {
  initialFilter?: string
  onFilterChange?: (id: string) => void
  onSubFilterChange?: (id: string) => void
}) {
  const [active, setActive] = useState(initialFilter)

  // Select a main filter and tell the parent.
  const selectFilter = (id: string) => {
    setActive(id)
    onFilterChange?.(id)
  }

  return (
    <aside className="search-sidebar">
      <h2 className="search-sidebar__title">Search results</h2>
      <h3 className="search-sidebar__heading">Filters</h3>

      {FILTERS.map((filter) => (
        <div key={filter.id}>
          <FilterButton
            filter={filter}
            active={active === filter.id}
            onClick={() => selectFilter(filter.id)}
          />
          {filter.id === 'people' && active === 'people' && (
            <div className="search-sub-list">
              {PEOPLE_SUB_FILTERS.map((sub) => (
                <SubFilterButton
                  key={sub.id}
                  label={sub.label}
                  onClick={() => onSubFilterChange?.(sub.id)}
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </aside>
  )
}

function FacebookSearch({
  query,
  users,
  onSelectUser,
}: {
  query: string
  users: SocialUser[]
  onSelectUser: (user: SocialUser) => void
}) {
  const matchingUsers = users.filter((user) => {
    const searchTerm = query.toLowerCase()
    return user.name.toLowerCase().includes(searchTerm) || user.username.toLowerCase().includes(searchTerm)
  })

  const initials = (name: string) =>
    name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

  return (
    <div className="search-layout">
      <SearchSidebar />
      <main className="search-results" aria-label="Search results">
        <h1>Results for &ldquo;{query}&rdquo;</h1>
        {matchingUsers.length === 0 ? (
          <p className="search-results__empty">No results found.</p>
        ) : (
          matchingUsers.map((user) => (
            <button
              key={user.id}
              className="search-results__user"
              onClick={() => onSelectUser(user)}
            >
              <span className="search-results__avatar" aria-hidden="true">
                {user.avatar ? <img src={user.avatar} alt="" /> : initials(user.name)}
              </span>
              <span className="search-results__info">
                <strong>{user.name}</strong>
                <span>
                  @{user.username} · {user.followers.toLocaleString()} followers
                </span>
              </span>
            </button>
          ))
        )}
      </main>
    </div>
  )
}

export default FacebookSearch
