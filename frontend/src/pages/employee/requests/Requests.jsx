import { useEffect, useState } from "react";

import employeeRequestService from "../../../services/employeeRequestService";

import Loading from "../../../components/common/Loading/Loading";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import Table from "../../../components/common/Table/Table";
import Badge from "../../../components/common/Badge/Badge";
import Button from "../../../components/common/Button/Button";
import Modal from "../../../components/common/Modal/Modal";
import Select from "../../../components/common/Select/Select";
import TextArea from "../../../components/common/TextArea/TextArea";
import notify from "../../../utils/notify";

import Pagination from "../../../components/common/Pagination/Pagination";
export default function Requests() {

    const [loading, setLoading] = useState(true);

    // Paginação da tabela (10 registos por página).
    const [page, setPage] = useState(1);

    const [requests, setRequests] = useState([]);

    const [search, setSearch] = useState("");

    const [selectedRequest, setSelectedRequest] = useState(null);

    const [showModal, setShowModal] = useState(false);

    const [status, setStatus] = useState("Em Processamento");

    // Filtro da tabela por estado do pedido.
    const [statusFilter, setStatusFilter] = useState("Todos");

    const [observations, setObservations] = useState("");

    useEffect(() => {

        loadRequests();

    }, []);

    async function loadRequests() {

        try {

            setLoading(true);

            const data = await employeeRequestService.getAll();

            setRequests(data);

        } catch (error) {
            notify.error(error, "Não foi possível carregar os dados.");
        } finally {

            setLoading(false);

        }

    }

    function handleView(request) {

        setSelectedRequest(request);

        setStatus(NEXT[request.status]?.[0] || request.status);

        setObservations(request.observations || "");

        setShowModal(true);

    }

    async function handleSave() {

        try {

            await employeeRequestService.update(

                selectedRequest.id,

                {

                    document_type_id: selectedRequest.document_type.id,

                    status,

                    observations

                }

            );

            notify.success("Pedido actualizado com sucesso.");
            setShowModal(false);

            loadRequests();

        } catch (error) {

            notify.error(error, "Erro ao actualizar o pedido.");

        }

    }

    if (loading) {

        return <Loading />;

    }

    const filtered = requests.filter(request =>

        (statusFilter === "Todos" || request.status === statusFilter) && (

        request.reference.toLowerCase().includes(search.toLowerCase()) ||

        request.student?.user?.name?.toLowerCase().includes(search.toLowerCase()) ||

        request.document_type?.name?.toLowerCase().includes(search.toLowerCase())

        )
    );

    // Transições permitidas ao funcionário. «Em Processamento» é automático
    // (quando o estudante paga); Entregue e Cancelado são estados finais.
    const NEXT = {
        "Em Processamento": ["Pronto", "Cancelado"],
        "Pronto": ["Entregue", "Cancelado"],
    };
    const isFinal = (request) => !NEXT[request?.status];

    const PER_PAGE = 10;
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

    return (

        <>

            <div className="dashboard-header">

                <h1>Pedidos de Documentos</h1>

                <p>Consulte e processe os pedidos registados.</p>

            </div>

            <SearchBar

                placeholder="Pesquisar..."

                value={search}

                onChange={e => setSearch(e.target.value)}

            />

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
                {["Todos", "Em Processamento", "Pronto", "Entregue", "Cancelado"].map(option => (
                    <Button
                        key={option}
                        variant={statusFilter === option ? "primary" : "secondary"}
                        onClick={() => { setStatusFilter(option); setPage(1); }}
                    >
                        {option}
                        {" ("}
                        {option === "Todos" ? requests.length : requests.filter(r => r.status === option).length}
                        {")"}
                    </Button>
                ))}
            </div>

            <Table

                columns={[

                    "Referência",

                    "Estudante",

                    "Documento",

                    "Estado",

                    "Pagamento",

                    "Data",

                    "Ações"

                ]}

            >

                {

                    filtered.length > 0

                        ?

                        pageItems.map(request => (

                            <tr key={request.id}>

                                <td>{request.reference}</td>

                                <td>{request.student?.user?.name}</td>

                                <td>{request.document_type?.name}</td>

                                <td>

                                    <Badge status={request.status} />

                                </td>

                                <td>

                                    {request.payment
                                        ? <Badge status={request.payment.status} />
                                        : "-"}

                                </td>

                                <td>

                                    {

                                        request.requested_at

                                            ?

                                            new Date(

                                                request.requested_at

                                            ).toLocaleDateString("pt-PT")

                                            :

                                            "-"

                                    }

                                </td>

                                <td>

                                    <Button

                                        variant="primary"

                                        onClick={() => handleView(request)}

                                    >

                                        {isFinal(request) ? "Ver" : "Processar"}

                                    </Button>

                                </td>

                            </tr>

                        ))

                        :

                        <tr>

                            <td colSpan="7">

                                Nenhum pedido encontrado.

                            </td>

                        </tr>

                }

            </Table>

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />

            {

                showModal && selectedRequest && (

                    <Modal
                        open={showModal}
                        title="Processar Pedido"
                        onClose={() => setShowModal(false)}
                    >

                        <p>

                            <strong>Referência:</strong> {selectedRequest.reference}

                        </p>

                        <p>

                            <strong>Estudante:</strong> {selectedRequest.student?.user?.name}

                        </p>

                        <p>

                            <strong>Documento:</strong> {selectedRequest.document_type?.name}

                        </p>

                        <p>
                            <strong>Pagamento:</strong>{" "}
                            {selectedRequest.payment
                                ? <>
                                    <Badge status={selectedRequest.payment.status} />{" "}
                                    (ref. {selectedRequest.payment.reference})
                                  </>
                                : "-"}
                        </p>

                        {selectedRequest.payment?.status !== "Pago" && (
                            <p style={{ color: "#92400e", fontSize: 14 }}>
                                O pedido só pode avançar depois de o pagamento estar confirmado.
                            </p>
                        )}

                        {isFinal(selectedRequest) ? (
                            <p><strong>Estado:</strong> <Badge status={selectedRequest.status} /> (estado final)</p>
                        ) : (
                        <Select

                            label="Estado do Pedido"

                            value={status}

                            onChange={e => setStatus(e.target.value)}

                            options={(NEXT[selectedRequest.status] || [selectedRequest.status]).map(v => ({ value: v, label: v }))}

                        />
                        )}

                        <TextArea

                            label="Observações"

                            value={observations}

                            onChange={e => setObservations(e.target.value)}

                            rows={4}

                        />

                        <div

                            style={{

                                display: "flex",

                                justifyContent: "flex-end",

                                gap: 12,

                                marginTop: 20

                            }}

                        >

                            <Button

                                variant="secondary"

                                onClick={() => setShowModal(false)}

                            >

                                Cancelar

                            </Button>

                            <Button

                                variant="primary"

                                onClick={handleSave}

                                disabled={isFinal(selectedRequest)}

                            >

                                Guardar Alterações

                            </Button>

                        </div>

                    </Modal>

                )

            }

        </>

    );

}