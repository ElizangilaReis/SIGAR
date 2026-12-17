import { useEffect, useMemo, useState } from "react";

import Modal from "../../../components/common/Modal/Modal";
import Input from "../../../components/common/Input/Input";
import Select from "../../../components/common/Select/Select";
import Button from "../../../components/common/Button/Button";
import notify from "../../../utils/notify";

export default function StudentForm({
    open,
    onClose,
    onSubmit,
    student = null,
    loading = false,
    faculties = [],
    courses = []
}) {

    const [form, setForm] = useState({
        name: "",
        email: "",
        student_number: "",
        bi: "",
        phone: "",
        birth_date: "",
        gender: "",
        faculty: "",
        course_id: "",
        status: "Activo"
    });

    // Mensagens do sistema: aparecem no alerta central (notify), não no topo do formulário.
    const setSystemMessage = (message) => {
        if (message) notify.error(message);
    };


    /*
    |--------------------------------------------------------------------------
    | Data mínima e máxima permitidas
    |--------------------------------------------------------------------------
    | O estudante deve ter entre 18 e 80 anos.
    */

    const { minBirthDate, maxBirthDate } = useMemo(() => {

        const today = new Date();

        const maxDate = new Date(today);
        maxDate.setFullYear(
            maxDate.getFullYear() - 18
        );

        const minDate = new Date(today);
        minDate.setFullYear(
            minDate.getFullYear() - 80
        );

        const formatDate = (date) => {

            const year = date.getFullYear();

            const month = String(
                date.getMonth() + 1
            ).padStart(2, "0");

            const day = String(
                date.getDate()
            ).padStart(2, "0");

            return `${year}-${month}-${day}`;
        };

        return {
            minBirthDate: formatDate(minDate),
            maxBirthDate: formatDate(maxDate)
        };

    }, []);


    /*
    |--------------------------------------------------------------------------
    | Inicialização do formulário
    |--------------------------------------------------------------------------
    */

    useEffect(() => {

        if (student) {

            setForm({

                name:
                    student.user?.name || "",

                email:
                    student.user?.email || "",

                student_number:
                    student.student_number || "",

                bi:
                    student.user?.bi || "",

                phone:
                    student.user?.phone || "",

                birth_date:
                    student.user?.birth_date
                        ?.substring(0, 10) || "",

                gender:
                    student.user?.gender || "",

                faculty:
                    student.course?.faculty?.id
                        ?.toString() || "",

                course_id:
                    student.course?.id
                        ?.toString() || "",

                status:
                    student.user?.status || "Activo"

            });

        } else {

            setForm({
                name: "",
                email: "",
                student_number: "",
                bi: "",
                phone: "",
                birth_date: "",
                gender: "",
                faculty: "",
                course_id: "",
                status: "Activo"
            });

        }

        setSystemMessage("");

    }, [student, open]);


    /*
    |--------------------------------------------------------------------------
    | Alteração dos campos
    |--------------------------------------------------------------------------
    */

    function handleChange(e) {

        const { name, value } = e.target;

        setSystemMessage("");


        /*
        |--------------------------------------------------------------------------
        | Nome
        |--------------------------------------------------------------------------
        | Permite letras, espaços, apóstrofos e hífen.
        */

        if (name === "name") {

            const onlyLetters =
                value.replace(
                    /[^\p{L}\s'-]/gu,
                    ""
                );

            setForm(prev => ({
                ...prev,
                name: onlyLetters
            }));

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Telefone
        |--------------------------------------------------------------------------
        | Permite apenas números.
        */

        if (name === "bi") {

            setForm(prev => ({
                ...prev,
                bi: value.toUpperCase().replace(/\s/g, "").slice(0, 14)
            }));

            return;
        }

        if (name === "phone") {

            const onlyNumbers =
                value
                    .replace(/\D/g, "")
                    .slice(0, 9);

            setForm(prev => ({
                ...prev,
                phone: onlyNumbers
            }));

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Faculdade
        |--------------------------------------------------------------------------
        | Ao mudar a faculdade, o curso é limpo.
        */

        if (name === "faculty") {

            setForm(prev => ({
                ...prev,
                faculty: value,
                course_id: ""
            }));

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Outros campos
        |--------------------------------------------------------------------------
        */

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    }


    /*
    |--------------------------------------------------------------------------
    | Validação do formulário
    |--------------------------------------------------------------------------
    */

    function validateForm() {

        const nameRegex =
            /^[\p{L}\s'-]+$/u;

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        if (!form.name.trim()) {

            return "O nome é obrigatório.";
        }

        if (!nameRegex.test(form.name.trim())) {

            return "O nome introduzido não é válido.";
        }


        if (!form.email.trim()) {

            return "O email é obrigatório.";
        }

        if (!emailRegex.test(form.email.trim())) {

            return "O email introduzido não é válido.";
        }


        if (!form.bi.trim()) {

            return "O BI é obrigatório.";
        }

        if (!/^[0-9]{9}[A-Z]{2}[0-9]{3}$/.test(form.bi.trim())) {

            return "O número do BI deve ter 9 números, 2 letras e 3 números (ex.: 001122334LA045).";
        }


        if (!form.phone.trim()) {

            return "O número de telefone é obrigatório.";
        }

        if (!/^\d+$/.test(form.phone)) {

            return "O telefone deve conter apenas números.";
        }

        if (form.phone.length !== 9) {

            return "O telefone deve ter exactamente 9 dígitos.";
        }


        if (!form.birth_date) {

            return "A data de nascimento é obrigatória.";
        }


        if (
            form.birth_date < minBirthDate ||
            form.birth_date > maxBirthDate
        ) {

            return "O estudante deve ter entre 18 e 80 anos.";
        }


        if (!form.gender) {

            return "Seleccione o sexo.";
        }


        if (!form.faculty) {

            return "Seleccione a faculdade.";
        }


        if (!form.course_id) {

            return "Seleccione o curso.";
        }


        if (!form.status) {

            return "Seleccione o estado.";
        }


        return null;
    }


    /*
    |--------------------------------------------------------------------------
    | Mensagens provenientes da API
    |--------------------------------------------------------------------------
    */

    function getSystemMessage(error) {

        const response =
            error?.response?.data;

        const errors =
            response?.errors;


        if (errors) {

            if (errors.bi) {

                return "Este BI já está registado no sistema.";
            }

            if (errors.email) {

                return "Este email já está registado no sistema.";
            }

            if (errors.phone) {

                return "O número de telefone introduzido não é válido.";
            }

            if (errors.birth_date) {

                return errors.birth_date[0] ||
                    "A idade deve estar entre 18 e 80 anos.";
            }

            if (errors.name) {

                return "O nome introduzido não é válido.";
            }

            if (errors.gender) {

                return "O sexo seleccionado não é válido.";
            }

            if (errors.course_id) {

                return "O curso seleccionado é inválido.";
            }

            if (errors.status) {

                return "O estado seleccionado não é válido.";
            }
        }


        if (response?.message) {

            return response.message;
        }


        return "Não foi possível guardar os dados do estudante.";
    }


    /*
    |--------------------------------------------------------------------------
    | Submissão
    |--------------------------------------------------------------------------
    */

    async function handleSubmit(e) {

        e.preventDefault();

        setSystemMessage("");


        const validationMessage =
            validateForm();


        if (validationMessage) {

            setSystemMessage(
                validationMessage
            );

            return;
        }


        try {

            await onSubmit(form);

        } catch (error) {

            console.error(error);

            setSystemMessage(
                getSystemMessage(error)
            );
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Cursos filtrados pela faculdade
    |--------------------------------------------------------------------------
    */

    const filteredCourses = useMemo(() => {

        if (!form.faculty) {

            return [];
        }

        return courses

            .filter(course =>
                Number(course.faculty_id) ===
                Number(form.faculty)
            )

            .sort((a, b) =>
                a.name.localeCompare(b.name)
            );

    }, [
        courses,
        form.faculty
    ]);


    return (

        <Modal
            open={open}
            onClose={onClose}
            title={
                student
                    ? "Editar Estudante"
                    : "Novo Estudante"
            }
            footer={
                <>
                    <Button
                        variant="secondary"
                        onClick={onClose}
                    >
                        Cancelar
                    </Button>

                    <Button
                        onClick={handleSubmit}
                    >
                        {
                            loading
                                ? "Guardar..."
                                : "Guardar"
                        }
                    </Button>
                </>
            }
        >



            <form onSubmit={handleSubmit}>

                <Input
                    label="Nome"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />


                <Input
                    label="Email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />


                <Input
                    label="BI"
                    name="bi"
                    value={form.bi}
                    onChange={handleChange}
                    placeholder="Ex.: 001122334LA045"
                    maxLength={14}
                    required
                />


                <Input
                    label="Telefone"
                    type="tel"
                    inputMode="numeric"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={9}
                    required
                />


                <Input
                    label="Data de nascimento"
                    type="date"
                    name="birth_date"
                    value={form.birth_date}
                    onChange={handleChange}
                    min={minBirthDate}
                    max={maxBirthDate}
                    required
                />


                <Select
                    label="Sexo"
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    options={[
                        {
                            value: "Masculino",
                            label: "Masculino"
                        },
                        {
                            value: "Feminino",
                            label: "Feminino"
                        }
                    ]}
                    required
                />


                <Select
                    label="Faculdade"
                    name="faculty"
                    value={form.faculty}
                    onChange={handleChange}
                    options={
                        faculties.map(
                            faculty => ({
                                value:
                                    faculty.id.toString(),
                                label:
                                    faculty.name
                            })
                        )
                    }
                    required
                />


                <Select
                    label="Curso"
                    name="course_id"
                    value={form.course_id}
                    onChange={handleChange}
                    disabled={!form.faculty}
                    options={
                        filteredCourses.map(
                            course => ({
                                value:
                                    course.id.toString(),
                                label:
                                    course.name
                            })
                        )
                    }
                    required
                />


                <Select
                    label="Estado"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    options={[
                        {
                            value: "Activo",
                            label: "Activo"
                        },
                        {
                            value: "Inactivo",
                            label: "Inactivo"
                        }
                    ]}
                    required
                />

            </form>

        </Modal>
    );
}