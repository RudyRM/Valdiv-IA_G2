import React, { useEffect, useRef, useState } from "react";
import { FaMicrophone, FaStop } from "react-icons/fa";
import { toaster } from "../components/ui/toaster";
import { Button } from "@chakra-ui/react";

type Props = {
  uploadUrl: string;
  onResult?: (r: { text: string; audioUrl?: string; durationSec?: number }) => void;
  onProcessingChange?: (busy: boolean) => void;
  disabled?: boolean; // 👈 NUEVA
};

export default function RecorderButton({ uploadUrl, onResult, onProcessingChange, disabled}: Props) {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [permissionState, setPermissionState] = useState<"prompt" | "granted" | "denied" | "unknown">("unknown");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const tStartRef = useRef<number | null>(null);

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      try { mediaRecorderRef.current?.stop(); } catch {}
      streamRef.current?.getTracks().forEach(tr => tr.stop());
    };
  }, []);

  // Leer estado de permisos (si el navegador lo soporta)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // ts-expect-error — Permissions API puede no existir
        const status = await navigator.permissions?.query?.({ name: "microphone" as any });
        if (!status || cancelled) return;
        const map: any = { "prompt": "prompt", "granted": "granted", "denied": "denied" };
        setPermissionState(map[status.state] ?? "unknown");
        status.onchange = () => {
          const map2: any = { "prompt": "prompt", "granted": "granted", "denied": "denied" };
          setPermissionState(map2[status.state] ?? "unknown");
        };
      } catch {
        setPermissionState("unknown");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  async function ensureMediaRecorder(): Promise<MediaRecorder> {
    if (mediaRecorderRef.current) return mediaRecorderRef.current;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Elegir MIME soportado
      let mimeType = "";
      const candidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/ogg",
        "audio/mp4"
      ];
      for (const c of candidates) {
        if ((window as any).MediaRecorder?.isTypeSupported?.(c)) { mimeType = c; break; }
      }

      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

      mr.onstart = () => { tStartRef.current = performance.now(); };
      mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onerror = (e: any) => {
        toaster.create({ title: "🎤 Error de grabación", description: String(e?.error || e) });
      };
      mr.onstop = async () => {
        const tStop = performance.now();
        const durationSec = tStartRef.current ? (tStop - tStartRef.current) / 1000 : undefined;

        const blob = new Blob(chunksRef.current, { type: mimeType || "audio/webm" });
        chunksRef.current = [];
        const audioUrl = URL.createObjectURL(blob);

        setBusy(true);
        onProcessingChange?.(true);                // 👈 avisa que estamos procesando 
        toaster.create({ title: "Procesando audio…", description: "Subiendo al servidor…" });

        try {
          const form = new FormData();
          form.append("audio", blob, `recording.${blob.type.includes("ogg") ? "ogg" : blob.type.includes("mp4") ? "m4a" : "webm"}`);
          const res = await fetch(uploadUrl, { method: "POST", body: form });

          if (!res.ok) {
            let text = "";
            try { text = await res.text(); } catch {}
            toaster.create({
              title: `❌ Error del servidor (${res.status})`,
              description: text ? text.slice(0, 140) : "Ver consola para más detalles."
            });
            return;
          }

          let data: any = null;
          const raw = await res.text();
          try { data = JSON.parse(raw); } catch {
            toaster.create({ title: "❌ Respuesta inválida", description: "El servidor no devolvió JSON válido." });
            return;
          }

          onResult?.({ text: data?.text ?? "", audioUrl, durationSec });
          toaster.create({ title: "✅ Transcripción completada", description: "Texto insertado." });
        } catch (err: any) {
          toaster.create({ title: "❌ Error al transcribir", description: "Revisa la conexión con el servidor." });
        } finally {
          setBusy(false);
          onProcessingChange?.(false);
          setTimeout(() => URL.revokeObjectURL(audioUrl), 30000);
        }
      };

      mediaRecorderRef.current = mr;
      setPermissionState("granted");
      return mr;
    } catch (e: any) {
      // Permiso denegado o fallo
      setPermissionState("denied");
      toaster.create({
        title: "🎤 Micrófono no accesible",
        description: "No diste permisos. Pulsa el botón otra vez para reintentar o habilita el micrófono en los permisos del navegador."
      });
      throw e;
    }
  }

  const toggleRecording = async () => {
    if (busy) return;

    // Si está denegado, informar y reintentar al siguiente click
    if (permissionState === "denied") {
      try {
        // Forzar un nuevo intento (algunos navegadores muestran el diálogo otra vez si no está “bloqueado permanentemente”)
        await ensureMediaRecorder();
      } catch {
        // Si sigue denegado, no hagas nada más: el usuario debe habilitar permisos en el candado/ajustes del sitio
        return;
      }
    }

    try {
      const mr = await ensureMediaRecorder();

      if (!recording) {
        mr.start();
        setRecording(true);
        toaster.create({ title: "🎙️ Grabando…", description: "Pulsa nuevamente para detener." });
      } else {
        mr.stop();
        setRecording(false);
        // Opcional: cerrar el micrófono para liberar
        streamRef.current?.getTracks().forEach(tr => tr.stop());
        streamRef.current = null;
        mediaRecorderRef.current = null;
      }
    } catch (e) {
      // ya se notificó en ensureMediaRecorder
    }
  };

  return (
    <Button
      onClick={toggleRecording}
      borderRadius="full"
      size="md"
      bg={recording ? "red.500" : "#4CE07E"}
      color="white"
      minW="44px"
      h="44px"
      boxShadow="0 3px 8px rgba(76,224,126,0.25)"
      _hover={{ transform: "scale(1.05)", bg: recording ? "red.600" : "#3dd472" }}
      _active={{ transform: "scale(0.97)" }}
      disabled={busy || disabled} 
      title={busy ? "Procesando…" : recording ? "Detener" : "Grabar"}
    >
      {recording ? <FaStop size={16} /> : <FaMicrophone size={16} />}
    </Button>
  );
}
