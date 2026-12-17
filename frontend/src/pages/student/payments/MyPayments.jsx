import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import paymentService from '../../../services/paymentService';

import Loading from '../../../components/common/Loading/Loading';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import Table from '../../../components/common/Table/Table';
import Badge from '../../../components/common/Badge/Badge';
import Button from '../../../components/common/Button/Button';
import Modal from '../../../components/common/Modal/Modal';
import notify from "../../../utils/notify";

import Pagination from "../../../components/common/Pagination/Pagination";
export default function MyPayments() {

const location = useLocation();

const newPayment = location.state;

const [loading, setLoading] = useState(true);

// Paginação da tabela (10 registos por página).
const [page, setPage] = useState(1);

const [payments, setPayments] = useState([]);

const [search, setSearch] = useState('');

const [showNewPayment, setShowNewPayment] = useState(!!newPayment);

const [selectedPayment, setSelectedPayment] = useState(null);

const [receiptUrl, setReceiptUrl] = useState(null);

const [confirmingId, setConfirmingId] = useState(null);

// Referência pendente a mostrar na janela «Ver referência».
const [referencePayment, setReferencePayment] = useState(null);

useEffect(() => {
    loadPayments();
}, []);

async function loadPayments() {
    try {
        setLoading(true);
        const data = await paymentService.myPayments();
        setPayments(data);
    } catch (error) {
            notify.error(error, "Não foi possível carregar os dados.");
        } finally {
        setLoading(false);
    }
}

async function handleViewReceipt(payment) {
    try {
        const url = await paymentService.getReceiptBlob(payment.id);
        setReceiptUrl(url);
        setSelectedPayment(payment);
    } catch (error) {
        console.error(error);
        notify.error(error, "Não foi possível abrir o recibo.");
    }
}

async function handleConfirm(payment) {
    try {
        setConfirmingId(payment.id);
        const result = await paymentService.confirmPayment(payment.id);
        notify.success(result.message || "Pagamento confirmado com sucesso.");
    } catch (error) {
        notify.error(error, "Não foi possível confirmar o pagamento.");
    } finally {
        setConfirmingId(null);
        loadPayments();
    }
}

function formatDate(value) {
    return value
        ? new Date(value).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' })
        : '-';
}

function handlePrint() {
    if (!receiptUrl) return;

    const printWindow = window.open(receiptUrl, '_blank');
    printWindow.onload = () => {
        printWindow.print();
    };
}

if (loading) {
    return <Loading />;
}

const filtered = payments.filter(payment =>
    String(payment.reference).toLowerCase().includes(search.toLowerCase()) ||
    payment.status.toLowerCase().includes(search.toLowerCase())
);

const isSimulated = payments.some(payment => payment.is_simulated) || !!newPayment;

const PER_PAGE = 10;
const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
const currentPage = Math.min(page, totalPages);
const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

return (
    <>
        <div className="dashboard-header">
            <h1>Meus Pagamentos</h1>
            <p>Consulte as referências de pagamento e os recibos.</p>
        </div>

        {isSimulated && (
            <div
                style={{
                    background: '#eff6ff',
                    border: '1px solid #93c5fd',
                    borderRadius: 8,
                    padding: '12px 16px',
                    marginBottom: 20,
                    fontSize: 14,
                }}
            >
                <strong>Modo de demonstração:</strong> as referências seguem o formato
                Multicaixa (entidade, referência e montante), mas o pagamento é confirmado
                pelo próprio SIGAR, sem ligação à EMIS ou aos bancos.
            </div>
        )}

        {showNewPayment && newPayment && (
            <div
                style={{
                    background: '#ecfdf5',
                    border: '1px solid #22c55e',
                    borderRadius: 8,
                    padding: 20,
                    marginBottom: 20,
                    position: 'relative',
                }}
            >
                <h3>Pedido registado com sucesso</h3>

                <button
                    onClick={() => setShowNewPayment(false)}
                    style={{
                        position: 'absolute',
                        right: 15,
                        top: 15,
                        border: 'none',
                        background: 'transparent',
                        cursor: 'pointer',
                        fontSize: 18,
                        fontWeight: 'bold',
                    }}
                >
                    ×
                </button>

                <p>Utilize a referência abaixo para efectuar o pagamento.</p>

                <hr />

                {newPayment.entity && (
                    <p>
                        <strong>Entidade:</strong> {newPayment.entity}
                    </p>
                )}

                <p>
                    <strong>Referência:</strong> {newPayment.reference}
                </p>

                <p>
                    <strong>Valor:</strong> {newPayment.amount} Kz
                </p>

                <p>
                    <strong>Método:</strong> {newPayment.payment_method || 'Referência Multicaixa'}
                </p>

                <p>
                    <strong>Validade:</strong>{' '}
                    {formatDate(newPayment.expiry_date)}
                </p>

                <Button
                    variant="secondary"
                    onClick={() => {
                        navigator.clipboard.writeText(newPayment.reference);
                        notify.success("Referência copiada.");
                    }}
                >
                    Copiar referência
                </Button>
            </div>
        )}

        <SearchBar
            placeholder="Pesquisar..."
            value={search}
            onChange={e => setSearch(e.target.value)}
        />

        <Table
    columns={[
        'Entidade / Referência',
        'Documento',
        'Valor',
        'Validade',
        'Estado',
        'Ações',
    ]}
>
    {filtered.length > 0 ? (
        pageItems.map(payment => (
            <tr key={payment.id}>
                <td>
                    {payment.entity ? `${payment.entity} / ` : ''}
                    {payment.reference}
                </td>

                <td>
                    {payment.document_request?.document_type?.name ||
                        payment.documentRequest?.documentType?.name ||
                        '-'}
                </td>

                <td>
                    {Number(payment.amount).toLocaleString('pt-PT')} Kz
                </td>

                <td>
                    {payment.status === 'Pago'
                        ? `Pago em ${formatDate(payment.payment_date)}`
                        : formatDate(payment.expiry_date)}
                </td>

                <td>
                    <Badge status={payment.status} />
                </td>

                <td>
                    <div
                        style={{
                            display: 'flex',
                            gap: 8,
                        }}
                    >
                        {payment.status === 'Pendente' && (
                            <Button
                                variant="secondary"
                                onClick={() => setReferencePayment(payment)}
                            >
                                Ver referência
                            </Button>
                        )}

                        {payment.status === 'Pendente' && (
                            <Button
                                variant="primary"
                                disabled={confirmingId === payment.id}
                                onClick={() => handleConfirm(payment)}
                            >
                                {confirmingId === payment.id
                                    ? 'A confirmar...'
                                    : 'Já efectuei o pagamento'}
                            </Button>
                        )}

                        {payment.status === 'Pago' && (
                            <>
                                <Button
                                    variant="secondary"
                                    onClick={() => handleViewReceipt(payment)}
                                >
                                    Ver recibo
                                </Button>

                                <Button
                                    variant="primary"
                                    onClick={() =>
                                        paymentService.downloadReceipt(
                                            payment.id,
                                            payment.reference
                                        )
                                    }
                                >
                                    Download
                                </Button>
                            </>
                        )}
                    </div>
                </td>
            </tr>
        ))
    ) : (
        <tr>
            <td colSpan="6" style={{ textAlign: 'center' }}>
                Nenhum pagamento encontrado.
            </td>
        </tr>
    )}
</Table>


<Modal
    open={Boolean(referencePayment)}
    title="Referência de pagamento"
    onClose={() => setReferencePayment(null)}
    footer={
        <>
            <Button
                variant="secondary"
                onClick={() => {
                    navigator.clipboard?.writeText(referencePayment?.reference || '');
                    notify.success('Referência copiada.');
                }}
            >
                Copiar referência
            </Button>
            <Button onClick={() => setReferencePayment(null)}>Fechar</Button>
        </>
    }
>
    {referencePayment && (
        <div style={{ display: 'grid', gap: 10 }}>
            <p style={{ margin: 0 }}><strong>Documento:</strong> {referencePayment.document_request?.document_type?.name || referencePayment.documentRequest?.documentType?.name || '-'}</p>
            <p style={{ margin: 0 }}><strong>Entidade:</strong> {referencePayment.entity || '-'}</p>
            <p style={{ margin: 0, fontSize: 20 }}><strong>Referência:</strong> {referencePayment.reference}</p>
            <p style={{ margin: 0 }}><strong>Montante:</strong> {Number(referencePayment.amount).toLocaleString('pt-PT')} Kz</p>
            <p style={{ margin: 0 }}><strong>Válida até:</strong> {formatDate(referencePayment.expiry_date)}</p>
            <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>Referência no formato Multicaixa. Depois de pagar, use o botão «Já efectuei o pagamento».</p>
        </div>
    )}
</Modal>

<Pagination
    currentPage={currentPage}
    totalPages={totalPages}
    onPageChange={setPage}
/>

        <Modal
            open={!!selectedPayment}
            title={`Recibo - ${selectedPayment?.reference || ''}`}
            onClose={() => {
                if (receiptUrl) {
                    URL.revokeObjectURL(receiptUrl);
                }
                setReceiptUrl(null);
                setSelectedPayment(null);
            }}
        >
            {selectedPayment && receiptUrl && (
                <>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 16,
                        }}
                    >
                        <strong>{selectedPayment.reference}</strong>

                        <div
                            style={{
                                display: 'flex',
                                gap: 8,
                            }}
                        >
                            <Button
                                variant="secondary"
                                onClick={handlePrint}
                            >
                                Imprimir
                            </Button>

                            <Button
                                variant="primary"
                                onClick={() =>
                                    paymentService.downloadReceipt(
                                        selectedPayment.id,
                                        selectedPayment.reference
                                    )
                                }
                            >
                                Download
                            </Button>
                        </div>
                    </div>

                    <iframe
                        src={receiptUrl}
                        style={{
                            width: '100%',
                            height: '85vh',
                            border: '1px solid #e5e7eb',
                            borderRadius: 8,
                            background: '#fff',
                        }}
                        title="Recibo PDF"
                    />
                </>
            )}
        </Modal>
    </>
);

}
