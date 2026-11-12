export function getFirstName(user) {
  if (!user) return '';
  if (user.profile?.first_name) return user.profile.first_name;
  if (user.role === 'admin') return 'Admin';
  return user.email ? user.email.split('@')[0] : '';
}