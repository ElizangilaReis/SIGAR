import { useEffect, useMemo, useState } from "react";

import employeeService from "../../../services/employeeService";
import departmentService from "../../../services/departmentService";
import positionService from "../../../services/positionService";

import PageHeader from "../../../components/admin/PageHeader/PageHeader";
import Table from "../../../components/common/Table/Table";
import Button from "../../../components/common/Button/Button";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import Pagination from "../../../components/common/Pagination/Pagination";
import Loading from "../../../components/common/Loading/Loading";
import ConfirmDialog from "../../../components/common/ConfirmDialog/ConfirmDialog";

import EmployeeForm from "./EmployeeForm";
import notify from "../../../utils/notify";

export default function Employees() {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [positions, setPositions] = useState([]);

    const [loading, setLoading] = useState(false);

    const [openForm, setOpenForm] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [employeeSelected, setEmployeeSelected] = useState(null);
    const [employeeAction, setEmployeeAction] = useState("");

    const [systemMessage, setSystemMessage] = useState("");
    const [messageType] = useState("success");

    const perPage = 10;

    /*
    |--------------------------------------------------------------------------
    | Carregar dados
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            setLoading(true);

            const [
                employeesResponse,
                departmentsResponse,
                positionsResponse,
            ] = await Promise.all([
                employeeService.getAll(),
                departmentService.getAll(),
                positionService.getAll(),
            ]);

            const employeesData =
                employeesResponse?.data?.data ??
                employeesResponse?.data ??
                employeesResponse ??
                [];

            const departmentsData =
                departmentsResponse?.data?.data ??
                departmentsResponse?.data ??
                departmentsResponse ??
                [];

            const positionsData =
                positionsResponse?.data?.data ??
                positionsResponse?.data ??
                positionsResponse ??
                [];

            setEmployees(
                Array.isArray(employeesData)
                    ? employeesData
                    : []
            );

            setDepartments(
                Array.isArray(departmentsData)
                    ? departmentsData
                    : []
            );

            setPositions(
                Array.isArray(positionsData)
                    ? positionsData
                    : []
            );
        } catch {
            showMessage(
                "Não foi possível carregar os dados dos funcionários.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Mostrar mensagem do sistema
    |--------------------------------------------------------------------------
    */

    function showMessage(message, type = "success") {
        // Mensagem do sistema no canto do ecrã.
        if (type === "success") notify.success(message);
        else notify.error(message);
    }

    /*
    |--------------------------------------------------------------------------
    | Guardar funcionário
    |--------------------------------------------------------------------------
    */

    async function handleSave(data) {
        try {
            setLoading(true);
            setSystemMessage("");

            if (selectedEmployee) {
                await employeeService.update(
                    selectedEmployee.id,
                    data
                );

                showMessage(
                    "Dados do funcionário actualizados com sucesso.",
                    "success"
                );
            } else {
                await employeeService.create(data);

                showMessage(
                    "Funcionário criado com sucesso.",
                    "success"
                );
            }

            await loadData();

            setOpenForm(false);
            setSelectedEmployee(null);
        } catch (error) {
            const response = error?.response?.data;
            const errors = response?.errors;

            if (errors) {
                const firstError = Object.values(errors)
                    .flat()
                    .find(Boolean);

                showMessage(
                    firstError ||
                        "Não foi possível guardar os dados do funcionário.",
                    "error"
                );
            } else if (response?.message) {
                showMessage(
                    response.message,
                    "error"
                );
            } else {
                showMessage(
                    "Não foi possível guardar os dados do funcionário.",
                    "error"
                );
            }

            /*
             * Permite que o EmployeeForm também trate
             * os erros devolvidos pelo backend.
             */
            throw error;
        } finally {
            setLoading(false);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Alterar estado do funcionário
    |--------------------------------------------------------------------------
    */

    async function handleStatus() {
        if (!employeeSelected) {
            return;
        }

        try {
            setLoading(true);
            setSystemMessage("");

            const newStatus =
                employeeAction === "activar"
                    ? "Activo"
                    : "Inactivo";

            await employeeService.changeStatus(
                employeeSelected.id,
                newStatus
            );

            await loadData();

            setConfirmOpen(false);
            setEmployeeSelected(null);

            if (employeeAction === "activar") {
                showMessage(
                    "Funcionário activado com sucesso.",
                    "success"
                );
            } else {
                showMessage(
                    "Funcionário desactivado com sucesso.",
                    "success"
                );
            }

            setEmployeeAction("");
        } catch (error) {
            const response = error?.response?.data;

            showMessage(
                response?.message ||
                    "Não foi possível actualizar o estado do funcionário.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Pesquisa
    |--------------------------------------------------------------------------
    */

    const filteredEmployees = useMemo(() => {
        const searchValue = search
            .trim()
            .toLowerCase();

        if (!searchValue) {
            return employees;
        }

        return employees.filter((employee) => {
            const employeeNumber = String(
                employee?.employee_number ?? ""
            ).toLowerCase();

            const name =
                employee?.user?.name?.toLowerCase() ?? "";

            const email =
                employee?.user?.email?.toLowerCase() ?? "";

            const bi =
                employee?.user?.bi?.toLowerCase() ?? "";

            const department =
                employee?.department?.name?.toLowerCase() ?? "";

            const position =
                employee?.position?.name?.toLowerCase() ?? "";

            return (
                employeeNumber.includes(searchValue) ||
                name.includes(searchValue) ||
                email.includes(searchValue) ||
                bi.includes(searchValue) ||
                department.includes(searchValue) ||
                position.includes(searchValue)
            );
        });
    }, [employees, search]);

    /*
    |--------------------------------------------------------------------------
    | Paginação
    |--------------------------------------------------------------------------
    */

    const totalPages = Math.ceil(
        filteredEmployees.length / perPage
    );

    const paginatedEmployees = useMemo(() => {
        const start = (page - 1) * perPage;

        return filteredEmployees.slice(
            start,
            start + perPage
        );
    }, [filteredEmployees, page]);

    /*
    |--------------------------------------------------------------------------
    | Interface
    |--------------------------------------------------------------------------
    */

    return (
        <>
            <PageHeader
                title="Gestão de Funcionários"
                subtitle="Gerir funcionários registados."
                buttonText="Novo Funcionário"
                onButtonClick={() => {
                    setSystemMessage("");
                    setSelectedEmployee(null);
                    setOpenForm(true);
                }}
            />

            {systemMessage && (
                <div
                    style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: "12px",
                        marginBottom: "18px",
                        padding: "12px 14px",
                        backgroundColor:
                            messageType === "success"
                                ? "#f0fdf4"
                                : "#fef2f2",
                        border:
                            messageType === "success"
                                ? "1px solid #bbf7d0"
                                : "1px solid #fecaca",
                        borderRadius: "8px",
                        color:
                            messageType === "success"
                                ? "#166534"
                                : "#991b1b",
                        fontSize: "14px",
                        lineHeight: "1.4",
                    }}
                    role="alert"
                >
                    <span>
                        {systemMessage}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setSystemMessage("")
                        }
                        style={{
                            border: "none",
                            background: "transparent",
                            color:
                                messageType === "success"
                                    ? "#166534"
                                    : "#991b1b",
                            fontSize: "20px",
                            cursor: "pointer",
                            padding: "0 4px",
                            lineHeight: "1",
                        }}
                        aria-label="Fechar mensagem"
                    >
                        ×
                    </button>
                </div>
            )}

            <SearchBar
                value={search}
                onChange={(value) => {
                    setSearch(value);
                    setPage(1);
                }}
                placeholder="Pesquisar funcionário..."
            />

            {loading ? (
                <Loading />
            ) : (
                <Table
                    columns={[
                        "Nº",
                        "Nome",
                        "Email",
                        "Departamento",
                        "Cargo",
                        "Estado",
                        "Acções",
                    ]}
                >
                    {paginatedEmployees.length === 0 ? (
                        <tr>
                            <td
                                colSpan={7}
                                style={{
                                    textAlign: "center",
                                    padding: "30px",
                                }}
                            >
                                Nenhum funcionário encontrado.
                            </td>
                        </tr>
                    ) : (
                        paginatedEmployees.map((employee) => (
                            <tr key={employee.id}>
                                <td>
                                    {employee.employee_number}
                                </td>

                                <td>
                                    {employee.user?.name}
                                </td>

                                <td>
                                    {employee.user?.email}
                                </td>

                                <td>
                                    {employee.department?.name}
                                </td>

                                <td>
                                    {employee.position?.name}
                                </td>

                                <td>
                                    {employee.user?.status}
                                </td>

                                <td>
                                    <div
                                        style={{
                                            display: "flex",
                                            gap: "8px",
                                        }}
                                    >
                                        <Button
                                            variant="secondary"
                                            onClick={() => {
                                                setSystemMessage("");
                                                setSelectedEmployee(
                                                    employee
                                                );
                                                setOpenForm(true);
                                            }}
                                        >
                                            Editar
                                        </Button>

                                        {employee.user?.status ===
                                        "Activo" ? (
                                            <Button
                                                variant="danger"
                                                onClick={() => {
                                                    setSystemMessage("");

                                                    setEmployeeAction(
                                                        "desactivar"
                                                    );

                                                    setEmployeeSelected(
                                                        employee
                                                    );

                                                    setConfirmOpen(
                                                        true
                                                    );
                                                }}
                                            >
                                                Desactivar
                                            </Button>
                                        ) : (
                                            <Button
                                                variant="success"
                                                onClick={() => {
                                                    setSystemMessage("");

                                                    setEmployeeAction(
                                                        "activar"
                                                    );

                                                    setEmployeeSelected(
                                                        employee
                                                    );

                                                    setConfirmOpen(
                                                        true
                                                    );
                                                }}
                                            >
                                                Activar
                                            </Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </Table>
            )}

            <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
            />

            <EmployeeForm
                open={openForm}
                onClose={() => {
                    setOpenForm(false);
                    setSelectedEmployee(null);
                }}
                onSubmit={handleSave}
                employee={selectedEmployee}
                loading={loading}
                departments={departments}
                positions={positions}
            />

            <ConfirmDialog
                open={confirmOpen}
                title={
                    employeeAction === "activar"
                        ? "Activar Funcionário"
                        : "Desactivar Funcionário"
                }
                message={
                    employeeAction === "activar"
                        ? "Tem a certeza que pretende activar este funcionário?"
                        : "Tem a certeza que pretende desactivar este funcionário?"
                }
                onConfirm={handleStatus}
                onCancel={() => {
                    setConfirmOpen(false);
                    setEmployeeSelected(null);
                    setEmployeeAction("");
                }}
            />
        </>
    );
}