import { useEffect, useMemo, useState } from "react";

import Modal from "../../../components/common/Modal/Modal";
import Input from "../../../components/common/Input/Input";
import Select from "../../../components/common/Select/Select";
import Button from "../../../components/common/Button/Button";

export default function EmployeeForm({
    open,
    onClose,
    onSubmit,
    employee = null,
    loading = false,
    departments = [],
    positions = []
}) {

    const [form, setForm] = useState({
        name: "",
        email: "",
        bi: "",
        phone: "",
        birth_date: "",
        gender: "",
        department_id: "",
        position_id: "",
        status: "Activo"
    });

    const [systemMessage, setSystemMessage] = useState("");


    /*
    |--------------------------------------------------------------------------
    | Data mínima e máxima permitidas
    |--------------------------------------------------------------------------
    | O funcionário deve ter entre 18 e 80 anos.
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

        if (employee) {

            setForm({

                name:
                    employee.user?.name || "",

                email:
                    employee.user?.email || "",

                bi:
                    employee.user?.bi || "",

                phone:
                    employee.user?.phone || "",

                birth_date:
                    employee.user?.birth_date
                        ?.substring(0, 10) || "",

                gender:
                    employee.user?.gender || "",

                department_id:
                    employee.department?.id
                        ?.toString() || "",

                position_id:
                    employee.position?.id
                        ?.toString() || "",

                status:
                    employee.user?.status || "Activo"

            });

        } else {

            setForm({
                name: "",
                email: "",
                bi: "",
                phone: "",
                birth_date: "",
                gender: "",
                department_id: "",
                position_id: "",
                status: "Activo"
            });

        }

        setSystemMessage("");

    }, [employee, open]);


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
        */

        if (name === "phone") {

            const onlyNumbers =
                value
                    .replace(/\D/g, "")
                    .slice(0, 15);

            setForm(prev => ({
                ...prev,
                phone: onlyNumbers
            }));

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Departamento
        |--------------------------------------------------------------------------
        */

        if (name === "department_id") {

            setForm(prev => ({
                ...prev,
                department_id: value,
                position_id: ""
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
    | Validação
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

            return "Introduza um endereço de email válido.";
        }


        if (!form.bi.trim()) {

            return "O BI é obrigatório.";
        }


        if (!form.phone.trim()) {

            return "O número de telefone é obrigatório.";
        }

        if (!/^\d+$/.test(form.phone)) {

            return "O telefone deve conter apenas números.";
        }

        if (
            form.phone.length < 9 ||
            form.phone.length > 15
        ) {

            return "O telefone deve ter entre 9 e 15 dígitos.";
        }


        if (!form.birth_date) {

            return "A data de nascimento é obrigatória.";
        }


        if (
            form.birth_date < minBirthDate ||
            form.birth_date > maxBirthDate
        ) {

            return "O funcionário deve ter entre 18 e 80 anos.";
        }


        if (!form.gender) {

            return "Seleccione o sexo.";
        }


        if (!form.department_id) {

            return "Seleccione o departamento.";
        }


        if (!form.position_id) {

            return "Seleccione o cargo.";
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

                return "Este número de telefone não é válido ou já está registado no sistema.";
            }

            if (errors.name) {

                return "O nome introduzido não é válido.";
            }

            if (errors.birth_date) {

                return errors.birth_date[0] ||
                    "A idade do funcionário deve estar entre 18 e 80 anos.";
            }

            if (errors.gender) {

                return "O sexo seleccionado não é válido.";
            }

            if (errors.department_id) {

                return "O departamento seleccionado não é válido.";
            }

            if (errors.position_id) {

                return "O cargo seleccionado não é válido.";
            }

            if (errors.status) {

                return "O estado seleccionado não é válido.";
            }
        }


        if (response?.message) {

            return response.message;
        }


        return "Não foi possível guardar os dados do funcionário.";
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
    | Departamentos
    |--------------------------------------------------------------------------
    */

    const departmentOptions = useMemo(() => {

        return [...departments]

            .sort((a, b) =>
                a.name.localeCompare(b.name)
            )

            .map(department => ({

                value:
                    department.id.toString(),

                label:
                    department.name

            }));

    }, [departments]);


    /*
    |--------------------------------------------------------------------------
    | Cargos filtrados pelo departamento
    |--------------------------------------------------------------------------
    */

    const filteredPositions = useMemo(() => {

        if (!form.department_id) {

            return [];
        }

        return [...positions]

            .filter(position => {

                const departmentId =
                    position.department?.id ??
                    position.department_id;

                return Number(departmentId) ===
                    Number(form.department_id);

            })

            .sort((a, b) =>
                a.name.localeCompare(b.name)
            );

    }, [
        positions,
        form.department_id
    ]);


    /*
    |--------------------------------------------------------------------------
    | Opções dos cargos
    |--------------------------------------------------------------------------
    */

    const positionOptions = useMemo(() => {

        return filteredPositions.map(
            position => ({

                value:
                    position.id.toString(),

                label:
                    position.name

            })
        );

    }, [filteredPositions]);


    return (

        <Modal

            open={open}

            onClose={onClose}

            title={
                employee
                    ? "Editar Funcionário"
                    : "Novo Funcionário"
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
                            backgroundColor: "#fef2f2",
                            border: "1px solid #fecaca",
                            borderRadius: "8px",
                            color: "#991b1b",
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
                                color: "#991b1b",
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

                    required

                />


                <Input

                    label="Telefone"

                    type="tel"

                    name="phone"

                    value={form.phone}

                    onChange={handleChange}

                    inputMode="numeric"

                    maxLength={15}

                    required

                />


                <Input

                    label="Data de Nascimento"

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

                    label="Departamento"

                    name="department_id"

                    value={form.department_id}

                    onChange={handleChange}

                    options={departmentOptions}

                    required

                />


                <Select

                    label="Cargo"

                    name="position_id"

                    value={form.position_id}

                    onChange={handleChange}

                    options={positionOptions}

                    disabled={!form.department_id}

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