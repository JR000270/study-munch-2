// components/user_page.jsx
import { useNavigate, useOutletContext } from 'react-router-dom';
import UsageSection from './settings/usage_section';
import PasswordForm from './settings/password_form';
import DeleteAccount from './settings/delete_account';

export default function UserPage() {
  const { user, signOut } = useOutletContext();
  const navigate = useNavigate();

  // signOut clears the token, topic and user in App. Navigating explicitly to the
  // welcome page means we don't rely on the route guard's redirect to get there.
  function handleSignOut() {
    signOut();
    navigate("/", { replace: true });
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl">Settings</h1>
          <p className="text-cream text-sm">Signed in as {user.username}</p>
        </div>
        <button onClick={handleSignOut}
          className="munch-btn-ghost">
          Sign out
        </button>
      </div>

      <UsageSection />
      <PasswordForm />
      <DeleteAccount onDeleted={handleSignOut} />
    </div>
  );
}
