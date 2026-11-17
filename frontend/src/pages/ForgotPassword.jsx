import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/auth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setNotice(null);
    setSaving(true);
    try {
      const result = await forgotPassword(email.trim());
      setNotice({ type: "success", text: result.message || "Se a conta existir, receberá instruções por email." });
    } catch (error) {
      setNotice({ type: "error", text: error.message || "Não foi possível processar o pedido." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="auth-recovery">
      <section className="auth-recovery__brand" aria-label="SIGAR">
        <span className="auth-recovery__eyebrow">SIGAR · Serviços Académicos</span>
        <h1>Recupere o acesso à sua conta.</h1>
        <p>Uma plataforma integrada para acompanhar os serviços e documentos académicos com segurança.</p>
      </section>
      <section className="auth-recovery__panel">
        <div className="auth-recovery__card">
          <h2>Recuperar palavra-passe</h2>
          <p>Introduza o email associado à sua conta. Se estiver activa, receberá uma ligação de recuperação.</p>
          {notice && <div role="alert" className={`auth-recovery__notice auth-recovery__notice--${notice.type}`}>{notice.text}</div>}
          <form className="auth-recovery__form" onSubmit={submit}>
            <div className="auth-recovery__field">
              <label htmlFor="recovery-email">Endereço de email</label>
              <input id="recovery-email" type="email" autoComplete="email" placeholder="nome@exemplo.com" required maxLength={255} value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <button className="auth-recovery__submit" disabled={saving} type="submit">{saving ? "A enviar..." : "Enviar ligação de recuperação"}</button>
          </form>
          <Link className="auth-recovery__back" to="/login">Voltar ao início de sessão</Link>
        </div>
      </section>
    </main>
  );
}
