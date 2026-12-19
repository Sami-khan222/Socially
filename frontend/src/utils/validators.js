export const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);
export const usernameOk = (v) => /^[a-zA-Z0-9_]{3,20}$/.test(v);

export function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) score++;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['#DC2626', '#DC2626', '#F59E0B', '#16A34A', '#16A34A'];
  return { score, label: pw ? labels[score] : '', color: colors[score] };
}
