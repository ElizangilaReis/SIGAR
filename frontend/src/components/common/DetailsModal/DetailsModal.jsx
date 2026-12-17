import Modal from "../Modal/Modal";
import Button from "../Button/Button";
import "./DetailsModal.css";

/*
 * Janela de consulta (só leitura) usada pelo botão «Ver» das tabelas
 * do administrador. rows: [["Rótulo", valor], ...]
 */
export default function DetailsModal({ open, title, rows = [], onClose }) {
    return (
        <Modal
            open={open}
            title={title}
            onClose={onClose}
            footer={<Button variant="secondary" onClick={onClose}>Fechar</Button>}
        >
            <dl className="details-modal">
                {rows.map(([label, value]) => (
                    <div key={label} className="details-modal__row">
                        <dt>{label}</dt>
                        <dd>{value === null || value === undefined || value === "" ? "—" : value}</dd>
                    </div>
                ))}
            </dl>
        </Modal>
    );
}
