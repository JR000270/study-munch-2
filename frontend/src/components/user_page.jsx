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
    <div className="max-w-3xl flex flex-col gap-8 background bg-gray-800 p-6 rounded-lg shadow-lg border border-amber-900">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-orange-400">User Settings</h2>
          <p className="text-orange-200 text-sm">Signed in as {user.username}</p>
        </div>
        <button onClick={handleSignOut}
          className="px-4 py-2 rounded border border-orange-500 text-orange-300 hover:bg-amber-950 hover:cursor-pointer">
          Sign out
        </button>
      </div>

      <UsageSection />
      <PasswordForm />
      <DeleteAccount onDeleted={handleSignOut} />
    </div>
  );
}
