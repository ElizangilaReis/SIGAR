import { useState } from "react";

import api from "../../../services/api";
import Button from "../Button/Button";
import "../Input/Input.css";
import "./ChangePassword.css";
import notify from "../../../utils/notify";
import { getUser } from "../../../services/auth";

const initialForm = {
  current_password: "",
  password: "",
  password_confirmation: "",
};

const fields = [
  ["current_password", "Palavra-passe actual", "current-password"],
  ["password", "Nova palavra-passe", "new-password"],
  ["password_confirmation", "Confirmar nova palavra-passe", "new-password"],
];

/*
 * Alteração da palavra-passe na área pessoal (RF02).
 * Usada nas configurações do estudante, do funcionário e do administrador.
 * As mensagens aparecem no alerta central (notify); os erros de cada campo
 * ficam por baixo do próprio campo.
 */
export default function ChangePassword() {
  // Conta da sessão iniciada: a alteração é sempre feita para este utilizador.
  // O campo escondido abaixo indica ao navegador a que conta pertence a nova
  // palavra-passe, para não perguntar «que credencial usar».
  const user = getUser() || {};
  const username =
    user.student?.student_number || user.student_number ||
    user.employee?.employee_number || user.employee_number ||
    user.email || user.name || "";

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    setErrors({});

    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      const text = "A nova palavra-passe deve ter pelo menos 8 caracteres, incluindo letras e números.";
      setErrors({ password: [text] });
      notify.error(text);
      return;
    }

    if (form.password !== form.password_confirmation) {
      const text = "A confirmação da palavra-passe não corresponde.";
      setErrors({ password_confirmation: [text] });
      notify.error(text);
      return;
    }

    try {
      setSaving(true);
      const response = await api.put("/change-password", form);
      setForm(initialForm);
      notify.success(response.data?.message || "Palavra-passe alterada com sucesso.");
    } catch (error) {
      setErrors(error?.response?.data?.errors || {});
      notify.error(error, "Não foi possível alterar a palavra-passe. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="settings-card change-password">
      <h3>Alterar Palavra-passe</h3>

      <p>Introduza a palavra-passe actual e escolha uma nova palavra-passe com letras e números.</p>

      <form onSubmit={handleSubmit} className="change-password__form">
        <input
          type="text"
          name="username"
          autoComplete="username"
          value={username}
          readOnly
          hidden
        />

        {fields.map(([name, label, autoComplete]) => (
          <div key={name} className="input-group">
            <label htmlFor={name}>{label}</label>

            <input
              id={name}
              name={name}
              type="password"
              autoComplete={autoComplete}
              value={form[name]}
              onChange={handleChange}
              required
              aria-invalid={Boolean(errors[name])}
            />

            {errors[name] && (
              <small className="change-password__error">{errors[name][0]}</small>
            )}
          </div>
        ))}

        <div>
          <Button type="submit" disabled={saving}>
            {saving ? "A alterar..." : "Alterar Palavra-passe"}
          </Button>
        </div>
      </form>
    </div>
  );
}
