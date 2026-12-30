import { Button } from "../components/ui/button";
import { useAuth } from "../hooks/useAuth";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen  p-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome, {user?.name}!</h1>
            <p className="mt-1 text-gray-500">
              Welcome to your Sweety dashboard.
            </p>
            <Button onClick={logout}>Logout</Button>
          </div>
        </div>
      </div>
    </main>
  );
}
