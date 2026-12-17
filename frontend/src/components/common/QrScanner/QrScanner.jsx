import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

import Button from "../Button/Button";

/*
 * Leitura do QR Code na página de validação pública.
 * - «Ler com a câmara»: usa a câmara do dispositivo (funciona em localhost
 *   ou em HTTPS, que são as condições exigidas pelos navegadores).
 * - «Carregar imagem do QR»: lê o QR a partir de uma fotografia, o que
 *   funciona em qualquer endereço, incluindo no telemóvel.
 * onCode recebe o código de verificação extraído do QR.
 */

// O QR do SIGAR contém um endereço .../verificar/CODIGO ou
// .../verificar-recibo/CODIGO; também aceita o código sozinho.
function extractCode(text) {
    const value = String(text || "").trim();
    const match = value.match(/verificar(?:-recibo)?\/([A-Za-z0-9]+)/);
    if (match) return match[1].toUpperCase();
    if (/^[A-Za-z0-9]{6,20}$/.test(value)) return value.toUpperCase();
    return null;
}

function decodeImageData(imageData) {
    const result = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "attemptBoth",
    });
    return result?.data || null;
}

export default function QrScanner({ onCode, onError }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const frameRef = useRef(null);
    const fileRef = useRef(null);
    const [scanning, setScanning] = useState(false);

    function stop() {
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setScanning(false);
    }

    useEffect(() => stop, []);

    function handleText(text) {
        const code = extractCode(text);
        if (code) {
            stop();
            onCode(code);
            return true;
        }
        onError?.("O QR Code lido não pertence a um documento ou recibo do SIGAR.");
        return false;
    }

    function tick() {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || !streamRef.current) return;

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const text = decodeImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
            if (text && handleText(text)) return;
        }

        frameRef.current = requestAnimationFrame(tick);
    }

    async function startCamera() {
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
            onError?.("Neste endereço o navegador não permite usar a câmara. Use «Carregar imagem do QR» ou leia o QR com a câmara do telemóvel.");
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment" },
                audio: false,
            });
            streamRef.current = stream;
            setScanning(true);

            // Espera que o elemento <video> apareça no ecrã.
            requestAnimationFrame(() => {
                const video = videoRef.current;
                if (!video) return;
                video.srcObject = stream;
                video.setAttribute("playsinline", "true");
                video.play();
                frameRef.current = requestAnimationFrame(tick);
            });
        } catch {
            onError?.("Não foi possível aceder à câmara. Verifique a permissão do navegador.");
            stop();
        }
    }

    function handleFile(event) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const text = decodeImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
            URL.revokeObjectURL(img.src);
            if (!text) {
                onError?.("Não foi encontrado nenhum QR Code na imagem. Tente uma fotografia mais nítida e próxima.");
                return;
            }
            handleText(text);
        };
        img.src = URL.createObjectURL(file);
    }

    return (
        <div style={{ marginTop: 14 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {!scanning ? (
                    <Button type="button" variant="secondary" onClick={startCamera}>
                        Ler QR Code com a câmara
                    </Button>
                ) : (
                    <Button type="button" variant="secondary" onClick={stop}>
                        Parar câmara
                    </Button>
                )}

                <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()}>
                    Carregar imagem do QR
                </Button>

                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFile}
                    style={{ display: "none" }}
                />
            </div>

            {scanning && (
                <div style={{ marginTop: 14 }}>
                    <video
                        ref={videoRef}
                        muted
                        style={{ width: "100%", maxWidth: 420, borderRadius: 12, border: "1px solid #d1d5db", background: "#000" }}
                    />
                    <p style={{ fontSize: 14, color: "#64748b" }}>Aponte a câmara para o QR Code do documento.</p>
                </div>
            )}

            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
}
