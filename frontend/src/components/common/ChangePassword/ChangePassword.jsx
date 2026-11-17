import { useState } from "react";
import api from "../../../services/api";

const initialForm = {
  current_password: "",
  password: "",
  password_confirmation: "",
};

export default function ChangePassword() {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    setErrors({});
    setMessage("");

    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setMessage("A nova palavra-passe deve ter pelo menos 8 caracteres, incluindo letras e números.");
      setMessageType("error");
      return;
    }
    if (form.password !== form.password_confirmation) {
      setMessage("A confirmação da palavra-passe não corresponde.");
      setMessageType("error");
      return;
    }

    try {
      setSaving(true);
      const response = await api.put("/change-password", form);
      setForm(initialForm);
      setMessage(response.data?.message || "Palavra-passe alterada com sucesso.");
      setMessageType("success");
    } catch (error) {
      const response = error?.response?.data;
      setErrors(response?.errors || {});
      setMessage(
        Object.values(response?.errors || {}).flat().find(Boolean) ||
        response?.message ||
        "Não foi possível alterar a palavra-passe. Tente novamente."
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" style={{ padding: 24, marginTop: 24 }}>
      <h3>Alterar Palavra-passe</h3>
      <p>Introduza a palavra-passe actual e escolha uma nova palavra-passe com letras e números.</p>
      {message && (
        <div role="alert" style={{ padding: 12, marginBottom: 16, borderRadius: 6, color: messageType === "error" ? "#991b1b" : "#166534", background: messageType === "error" ? "#fee2e2" : "#dcfce7" }}>
          {message}
          <button type="button" onClick={() => setMessage("")} aria-label="Fechar mensagem" style={{ float: "right" }}>×</button>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        {[
          ["current_password", "Palavra-passe actual"],
          ["password", "Nova palavra-passe"],
          ["password_confirmation", "Confirmar nova palavra-passe"],
        ].map(([name, label]) => (
          <div key={name} style={{ marginBottom: 16 }}>
            <label htmlFor={name} style={{ display: "block", marginBottom: 6 }}>{label}</label>
            <input id={name} name={name} type="password" autoComplete={name === "current_password" ? "current-password" : "new-password"} value={form[name]} onChange={handleChange} required minLength={name === "current_password" ? undefined : 8} style={{ width: "100%", padding: 10, boxSizing: "border-box" }} aria-invalid={Boolean(errors[name])} />
            {errors[name] && <small style={{ color: "#991b1b" }}>{errors[name][0]}</small>}
          </div>
        ))}
        <button type="submit" disabled={saving}>{saving ? "A alterar..." : "Alterar Palavra-passe"}</button>
      </form>
    </section>
  );
}
