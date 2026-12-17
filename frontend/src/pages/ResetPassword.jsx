import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/auth";
import notify from "../utils/notify";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const email = params.get("email") || "";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [completed, setCompleted] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (saving || completed) return;
    setNotice(null);
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      notify.error("A palavra-passe deve conter pelo menos 8 caracteres, letras e números.");
      return;
    }
    if (password !== confirmation) {
      notify.error("As palavras-passe não coincidem.");
      return;
    }
    setSaving(true);
    try {
      const result = await resetPassword({ token, email, password, password_confirmation: confirmation });
      const text = result.message || "Palavra-passe alterada com sucesso.";
      notify.success(text);
      setNotice({ type: "success", text });
      setPassword("");
      setConfirmation("");
      setCompleted(true);
    } catch (error) {
      notify.error(error.message || "Não foi possível redefinir a palavra-passe.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="auth-recovery">
      <section className="auth-recovery__brand" aria-label="SIGAR">
        <span className="auth-recovery__eyebrow">SIGAR · Segurança da conta</span>
        <h1>Um novo começo, com segurança.</h1>
        <p>Defina uma nova palavra-passe para continuar a utilizar os serviços académicos do SIGAR.</p>
      </section>
      <section className="auth-recovery__panel">
        <div className="auth-recovery__card">
          <h2>Definir nova palavra-passe</h2>
          {email && <p>Conta: <strong>{email}</strong></p>}
          {(!token || !email) && <div role="alert" className="auth-recovery__notice auth-recovery__notice--error">A ligação está incompleta. Solicite uma nova recuperação.</div>}
          {notice && <div role="alert" className={`auth-recovery__notice auth-recovery__notice--${notice.type}`}>{notice.text}</div>}
          {token && email && !completed && (
            <form className="auth-recovery__form" onSubmit={submit}>
              <div className="auth-recovery__field">
                <label htmlFor="new-password">Nova palavra-passe</label>
                <input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
              </div>
              <div className="auth-recovery__field">
                <label htmlFor="confirm-password">Confirmar palavra-passe</label>
                <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
              </div>
              <button className="auth-recovery__submit" type="submit" disabled={saving}>{saving ? "A guardar..." : "Guardar nova palavra-passe"}</button>
            </form>
          )}
          <Link className="auth-recovery__back" to="/login">{completed ? "Iniciar sessão" : "Voltar ao início de sessão"}</Link>
        </div>
      </section>
    </main>
  );
}
