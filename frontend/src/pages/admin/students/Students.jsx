import { useEffect, useMemo, useState } from "react";

import studentService from "../../../services/studentService";
import facultyService from "../../../services/facultyService";
import courseService from "../../../services/courseService";

import PageHeader from "../../../components/admin/PageHeader/PageHeader";
import Table from "../../../components/common/Table/Table";
import Button from "../../../components/common/Button/Button";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import Pagination from "../../../components/common/Pagination/Pagination";
import Loading from "../../../components/common/Loading/Loading";
import ConfirmDialog from "../../../components/common/ConfirmDialog/ConfirmDialog";

import StudentForm from "./StudentForm";
import notify from "../../../utils/notify";

export default function Students() {

    const [students, setStudents] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [courses, setCourses] = useState([]);

    const [loading, setLoading] = useState(false);

    const [openForm, setOpenForm] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [studentSelected, setStudentSelected] = useState(null);
    const [studentAction, setStudentAction] = useState("");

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


    /*
    |--------------------------------------------------------------------------
    | Mensagem do sistema
    |--------------------------------------------------------------------------
    */

    function showMessage(
        message,
        type = "success"
    ) {
        // Mensagem do sistema no canto do ecrã.
        if (type === "success") notify.success(message);
        else notify.error(message);
    }


    /*
    |--------------------------------------------------------------------------
    | Carregar dados
    |--------------------------------------------------------------------------
    */

    async function loadData() {

        try {

            setLoading(true);

            const [
                studentsResponse,
                facultiesResponse,
                coursesResponse
            ] = await Promise.all([

                studentService.getAll(),
                facultyService.getAll(),
                courseService.getAll()

            ]);


            setStudents(

                Array.isArray(studentsResponse)

                    ? studentsResponse

                    : studentsResponse?.data?.data ||
                      studentsResponse?.data ||
                      []

            );


            setFaculties(

                Array.isArray(facultiesResponse)

                    ? facultiesResponse

                    : facultiesResponse?.data?.data ||
                      facultiesResponse?.data ||
                      []

            );


            setCourses(

                Array.isArray(coursesResponse)

                    ? coursesResponse

                    : coursesResponse?.data?.data ||
                      coursesResponse?.data ||
                      []

            );

        } catch (error) {

            console.error(error);

            showMessage(
                "Não foi possível carregar os dados dos estudantes.",
                "error"
            );

        } finally {

            setLoading(false);

        }
    }


    /*
    |--------------------------------------------------------------------------
    | Guardar estudante
    |--------------------------------------------------------------------------
    */

    async function handleSave(data) {

        const isEditing =
            Boolean(selectedStudent);


        try {

            setLoading(true);

            setSystemMessage("");


            if (isEditing) {

                await studentService.update(
                    selectedStudent.id,
                    data
                );

            } else {

                await studentService.create(data);

            }


            await loadData();


            setOpenForm(false);
            setSelectedStudent(null);


            showMessage(

                isEditing

                    ? "Dados do estudante actualizados com sucesso."

                    : "Estudante criado com sucesso.",

                "success"

            );


        } catch (error) {

            console.error(error);

            const response =
                error?.response?.data;

            const errors =
                response?.errors;


            if (errors?.bi) {

                showMessage(
                    "Este BI já está registado no sistema.",
                    "error"
                );

            } else if (errors?.email) {

                showMessage(
                    "Este email já está registado no sistema.",
                    "error"
                );

            } else if (errors?.phone) {

                showMessage(
                    "O número de telefone introduzido não é válido.",
                    "error"
                );

            } else if (errors?.birth_date) {

                showMessage(
                    errors.birth_date[0] ||
                    "A idade deve estar entre 18 e 80 anos.",
                    "error"
                );

            } else if (errors?.name) {

                showMessage(
                    "O nome introduzido não é válido.",
                    "error"
                );

            } else if (errors?.course_id) {

                showMessage(
                    "O curso seleccionado é inválido.",
                    "error"
                );

            } else if (response?.message) {

                showMessage(
                    response.message,
                    "error"
                );

            } else {

                showMessage(
                    "Não foi possível guardar os dados do estudante.",
                    "error"
                );
            }

        } finally {

            setLoading(false);

        }
    }


    /*
    |--------------------------------------------------------------------------
    | Activar / desactivar estudante
    |--------------------------------------------------------------------------
    */

    async function handleStatus() {

        if (!studentSelected) {

            return;
        }


        const action =
            studentAction;


        try {

            setLoading(true);

            setSystemMessage("");


            await studentService.changeStatus(

                studentSelected.id,

                action === "activar"
                    ? "Activo"
                    : "Inactivo"

            );


            await loadData();


            setConfirmOpen(false);
            setStudentSelected(null);
            setStudentAction("");


            showMessage(

                action === "activar"

                    ? "Estudante activado com sucesso."

                    : "Estudante desactivado com sucesso.",

                "success"

            );


        } catch (error) {

            console.error(error);

            const response =
                error?.response?.data;


            showMessage(

                response?.message ||

                "Não foi possível actualizar o estado do estudante.",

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

    const filteredStudents = useMemo(() => {

        const searchValue =
            search.toLowerCase();


        return students.filter(student =>

            student.user?.name
                ?.toLowerCase()
                .includes(searchValue)

            ||

            student.user?.email
                ?.toLowerCase()
                .includes(searchValue)

            ||

            student.user?.bi
                ?.toLowerCase()
                .includes(searchValue)

            ||

            student.student_number
                ?.toLowerCase()
                .includes(searchValue)

            ||

            student.course?.name
                ?.toLowerCase()
                .includes(searchValue)

            ||

            student.course?.faculty?.name
                ?.toLowerCase()
                .includes(searchValue)

        );

    }, [
        students,
        search
    ]);


    /*
    |--------------------------------------------------------------------------
    | Resetar página ao pesquisar
    |--------------------------------------------------------------------------
    */

    useEffect(() => {

        setPage(1);

    }, [search]);


    /*
    |--------------------------------------------------------------------------
    | Paginação
    |--------------------------------------------------------------------------
    */

    const totalPages = Math.ceil(
        filteredStudents.length /
        perPage
    );


    const paginatedStudents = useMemo(() => {

        const start =
            (page - 1) *
            perPage;


        return filteredStudents.slice(
            start,
            start + perPage
        );

    }, [
        filteredStudents,
        page
    ]);


    /*
    |--------------------------------------------------------------------------
    | Interface
    |--------------------------------------------------------------------------
    */

    return (

        <>

            <PageHeader

                title="Gestão de Estudantes"

                subtitle="Gerir estudantes registados."

                buttonText="Novo Estudante"

                onButtonClick={() => {

                    setSystemMessage("");

                    setSelectedStudent(null);

                    setOpenForm(true);

                }}

            />


            {
                systemMessage && (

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
                            lineHeight: "1.4"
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
                                lineHeight: "1"
                            }}
                            aria-label="Fechar mensagem"
                        >
                            ×
                        </button>

                    </div>
                )
            }


            <SearchBar
                value={search}
                onChange={(value) => {

                    setSearch(value);
                    setPage(1);

                }}
                placeholder="Pesquisar estudante..."
            />


            {
                loading ? (

                    <Loading />

                ) : (

                    <Table

                        columns={[
                            "Nº",
                            "Nome",
                            "Email",
                            "Faculdade",
                            "Curso",
                            "Estado",
                            "Acções"
                        ]}

                    >

                        {
                            paginatedStudents.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan={7}
                                        style={{
                                            textAlign: "center",
                                            padding: "30px"
                                        }}
                                    >
                                        Nenhum estudante encontrado.
                                    </td>

                                </tr>

                            ) : (

                                paginatedStudents.map(
                                    student => (

                                        <tr
                                            key={student.id}
                                        >

                                            <td>
                                                {
                                                    student.student_number
                                                }
                                            </td>

                                            <td>
                                                {
                                                    student.user?.name
                                                }
                                            </td>

                                            <td>
                                                {
                                                    student.user?.email
                                                }
                                            </td>

                                            <td>
                                                {
                                                    student.course?.faculty
                                                        ?.abbreviation ||
                                                    student.course?.faculty
                                                        ?.name
                                                }
                                            </td>

                                            <td>
                                                {
                                                    student.course?.name
                                                }
                                            </td>

                                            <td>
                                                {
                                                    student.user?.status
                                                }
                                            </td>

                                            <td>

                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "8px"
                                                    }}
                                                >

                                                    <Button
                                                        variant="secondary"
                                                        onClick={() => {

                                                            setSystemMessage("");

                                                            setSelectedStudent(
                                                                student
                                                            );

                                                            setOpenForm(
                                                                true
                                                            );

                                                        }}
                                                    >
                                                        Editar
                                                    </Button>


                                                    {
                                                        student.user?.status ===
                                                        "Activo"

                                                            ? (

                                                                <Button
                                                                    variant="danger"
                                                                    onClick={() => {

                                                                        setSystemMessage("");

                                                                        setStudentAction(
                                                                            "desactivar"
                                                                        );

                                                                        setStudentSelected(
                                                                            student
                                                                        );

                                                                        setConfirmOpen(
                                                                            true
                                                                        );

                                                                    }}
                                                                >
                                                                    Desactivar
                                                                </Button>

                                                            )

                                                            : (

                                                                <Button
                                                                    variant="success"
                                                                    onClick={() => {

                                                                        setSystemMessage("");

                                                                        setStudentAction(
                                                                            "activar"
                                                                        );

                                                                        setStudentSelected(
                                                                            student
                                                                        );

                                                                        setConfirmOpen(
                                                                            true
                                                                        );

                                                                    }}
                                                                >
                                                                    Activar
                                                                </Button>

                                                            )
                                                    }

                                                </div>

                                            </td>

                                        </tr>

                                    )
                                )

                            )
                        }

                    </Table>

                )
            }


            <Pagination

                currentPage={page}

                totalPages={totalPages}

                onPageChange={setPage}

            />


            <StudentForm

                open={openForm}

                student={selectedStudent}

                faculties={faculties}

                courses={courses}

                loading={loading}

                onClose={() => {

                    setOpenForm(false);

                    setSelectedStudent(null);

                }}

                onSubmit={handleSave}

            />


            <ConfirmDialog

                open={confirmOpen}

                title={

                    studentAction === "activar"

                        ? "Activar estudante"

                        : "Desactivar estudante"

                }

                message={

                    studentAction === "activar"

                        ? "Pretende realmente activar este estudante?"

                        : "Pretende realmente desactivar este estudante?"

                }

                onConfirm={handleStatus}

                onCancel={() => {

                    setConfirmOpen(false);

                    setStudentSelected(null);

                    setStudentAction("");

                }}

            />

        </>

    );
}