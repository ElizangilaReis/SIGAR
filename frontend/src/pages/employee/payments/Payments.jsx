import { useEffect, useState } from "react";

import paymentService from "../../../services/paymentService";

import Loading from "../../../components/common/Loading/Loading";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import Table from "../../../components/common/Table/Table";
import Badge from "../../../components/common/Badge/Badge";
import notify from "../../../utils/notify";

import Pagination from "../../../components/common/Pagination/Pagination";
export default function Payments() {

    const [loading, setLoading] = useState(true);

    // Paginação da tabela (10 registos por página).
    const [page, setPage] = useState(1);

    const [payments, setPayments] = useState([]);

    const [search, setSearch] = useState("");

    useEffect(() => {

        loadPayments();

    }, []);

    async function loadPayments() {

        try {

            setLoading(true);

            const data = await paymentService.employeePayments();

            setPayments(data);

        } catch (error) {
            notify.error(error, "Não foi possível carregar os dados.");
        } finally {

            setLoading(false);

        }

    }


    if (loading) {

        return <Loading />;

    }

    const filtered = payments.filter(payment =>

        payment.reference.toLowerCase().includes(search.toLowerCase()) ||

        payment.student?.user?.name?.toLowerCase().includes(search.toLowerCase())

    );

    const PER_PAGE = 10;
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

    return (

        <>

            <div className="dashboard-header">

                <h1>Pagamentos</h1>

                <p>Consulta dos pagamentos dos estudantes.</p>

            </div>

            <SearchBar

                placeholder="Pesquisar pagamento..."

                value={search}

                onChange={e => setSearch(e.target.value)}

            />

            <Table

                columns={[

                    "Referência",

                    "Estudante",

                    "Valor",

                    "Estado"

                ]}

            >

                {pageItems.map(payment => (

                    <tr key={payment.id}>

                        <td>{payment.reference}</td>

                        <td>{payment.student?.user?.name}</td>

                        <td>

                            {Number(payment.amount).toLocaleString("pt-PT")} Kz

                        </td>

                        <td>

                            <Badge status={payment.status} />

                        </td>

                    </tr>

                ))}

            </Table>

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
            />

        </>

    );

}