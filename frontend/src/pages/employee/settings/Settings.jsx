import { logout } from "../../../services/auth";

import Button from "../../../components/common/Button/Button";
import ChangePassword from "../../../components/common/ChangePassword/ChangePassword";

export default function Settings() {


    async function handleLogout() {

        await logout();

        window.location.href = "/login";

    }


    return (

        <>

            <div className="dashboard-header">

                <h1>Configurações</h1>

                <p>Segurança da conta e sessão.</p>

            </div>

            <ChangePassword />

            <div className="card" style={{ padding: 24, marginTop: 24 }}>

                <h3>Sessão</h3>

                <p style={{ color: "#6b7280", marginTop: 8 }}>

                    Termine a sessão no dispositivo atual.

                </p>

                <div style={{ marginTop: 20 }}>

                    <Button

                        variant="danger"

                        onClick={handleLogout}

                    >

                        Terminar Sessão

                    </Button>

                </div>

            </div>

        </>

    );

}