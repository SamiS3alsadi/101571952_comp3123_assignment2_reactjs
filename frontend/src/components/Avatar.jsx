import { pictureUrl } from '../utils/format.js';

// Shows the employee picture, or a placeholder with initials when there is none.
export default function Avatar({ employee, size = 44, src }) {
  const url = src || pictureUrl(employee?.profile_picture);
  const style = { width: size, height: size, fontSize: size / 2.6 };
  const name = `${employee?.first_name || ''} ${employee?.last_name || ''}`.trim();

  if (url) return <img className="avatar" style={style} src={url} alt={name ? `${name} profile` : 'Profile preview'} />;

  const initials = `${employee?.first_name?.[0] || ''}${employee?.last_name?.[0] || ''}`.toUpperCase() || '?';
  return (
    <span className="avatar" style={style} role="img" aria-label="No profile picture">
      {initials}
    </span>
  );
}
