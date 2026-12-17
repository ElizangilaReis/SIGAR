import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import AppRoutes from "./routes";
import "./styles/toast.css";

export default function App() {
    return (
        <>
            <AppRoutes />

            <ToastContainer
                position="top-center"
                autoClose={4000}
                newestOnTop
                closeOnClick
                pauseOnHover
                draggable={false}
                limit={4}
                theme="light"
                hideProgressBar
            />
        </>
    );
}
