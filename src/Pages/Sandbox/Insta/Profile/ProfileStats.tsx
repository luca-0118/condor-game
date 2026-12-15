import type { SocialProfile } from '../../../../data/socialPost'

// The "posts / followers / following" counters on a profile page.
function ProfileStats({ profile }: { profile: SocialProfile }) {
  return (
    <ul className="profile-stats">
      <li>
        <strong>{profile.postCount.toLocaleString('en-US')}</strong> posts
      </li>
      <li>
        <strong>{profile.followers.toLocaleString('en-US')}</strong> followers
      </li>
      <li>
        <strong>{profile.following.toLocaleString('en-US')}</strong> following
      </li>
    </ul>
  )
}

export default ProfileStats
