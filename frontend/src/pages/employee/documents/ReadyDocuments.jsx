import { useEffect, useState } from "react";

import employeeRequestService from "../../../services/employeeRequestService";

import Loading from "../../../components/common/Loading/Loading";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import Table from "../../../components/common/Table/Table";
import Badge from "../../../components/common/Badge/Badge";
import Button from "../../../components/common/Button/Button";
import notify from "../../../utils/notify";

import Pagination from "../../../components/common/Pagination/Pagination";
export default function ReadyDocuments() {

    const [loading, setLoading] = useState(true);

    // Paginação da tabela (10 registos por página).
    const [page, setPage] = useState(1);

    const [documents, setDocuments] = useState([]);

    const [search, setSearch] = useState("");

    useEffect(() => {

        loadDocuments();

    }, []);

    async function loadDocuments() {

        try {

            setLoading(true);

            const data = await employeeRequestService.getReadyDocuments();

            setDocuments(data);

        } catch (error) {
            notify.error(error, "Não foi possível carregar os dados.");
        } finally {

            setLoading(false);

        }

    }

   async function handleDeliver(document) {

        try {

            await employeeRequestService.update(

                document.id,

                {

                    document_type_id: document.document_type.id,

                    status: "Entregue",

                    observations: document.observations || ""

                }

            );

            notify.success("Documento marcado como entregue.");

            await loadDocuments();

        } catch (error) {

            console.error(error.response?.data);

            notify.error(error, "Erro ao entregar documento.");

        }

    }

    if (loading) {

        return <Loading />;

    }

    const filtered = documents.filter(document =>

        document.reference.toLowerCase().includes(search.toLowerCase()) ||

        document.student?.user?.name?.toLowerCase().includes(search.toLowerCase()) ||

        document.document_type?.name?.toLowerCase().includes(search.toLowerCase())

    );

    const PER_PAGE = 10;
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

    return (

        <>

            <div className="dashboard-header">

                <h1>Documentos Prontos</h1>

                <p>Documentos disponíveis para entrega aos estudantes.</p>

            </div>

            <SearchBar

                placeholder="Pesquisar documento..."

                value={search}

                onChange={e => setSearch(e.target.value)}

            />

            <Table

                columns={[

                    "Referência",

                    "Estudante",

                    "Documento",

                    "Estado",

                    "Concluído em",

                    "Ações"

                ]}

            >

                {

                    filtered.length > 0

                        ?

                        pageItems.map(document => (

                            <tr key={document.id}>

                                <td>{document.reference}</td>

                                <td>{document.student?.user?.name}</td>

                                <td>{document.document_type?.name}</td>

                                <td>

                                    <Badge status={document.status} />

                                </td>

                                <td>

                                    {

                                        document.completed_at

                                            ?

                                            new Date(

                                                document.completed_at

                                            ).toLocaleDateString("pt-PT")

                                            :

                                            "-"

                                    }

                                </td>

                                <td>

                                    <Button

                                        variant="success"

                                        onClick={() => handleDeliver(document)}

                                    >

                                        Entregar

                                    </Button>

                                </td>

                            </tr>

                        ))

                        :

                        <tr>

                            <td colSpan="6">

                                Nenhum documento pronto para entrega.

                            </td>

                        </tr>

                }

            </Table>

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />

        </>

    );

}