import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="cms-login">
      <div className="cms-login-card">
        <p className="cms-login-brand">Quartier Nagold</p>
        <h1>Website bearbeiten</h1>
        <p className="cms-muted">Bitte melden Sie sich mit dem Editor-Passwort an.</p>
        <LoginForm />
      </div>
    </main>
  );
}
