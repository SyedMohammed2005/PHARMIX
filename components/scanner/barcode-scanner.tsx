
"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

type BarcodeScannerProps = {
  onDetected: (code: string) => void;
  onClose: () => void;
};

export function BarcodeScanner({
  onDetected,
  onClose,
}: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onDetectedRef = useRef(onDetected);
  const hasScanned = useRef(false);

  const [error, setError] = useState("");
  const [status, setStatus] = useState("Starting camera...");

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    let active = true;
    let stopScanner: (() => void) | undefined;

    const reader = new BrowserMultiFormatReader();

    const startScanner = async () => {
      if (!videoRef.current) return;

      try {
        const controls = await reader.decodeFromVideoDevice(
          undefined,
          videoRef.current,
          (result, _decodeError, callbackControls) => {
            if (!result || hasScanned.current || !active) {
              return;
            }

            hasScanned.current = true;

            callbackControls.stop();

            setStatus("Code detected!");

            onDetectedRef.current(result.getText());
          },
        );

        stopScanner = () => controls.stop();

        if (!active) {
          controls.stop();
          return;
        }

        setStatus("Point your camera at a barcode or QR code.");
      } catch (err) {
        if (!active) return;

        console.error("Barcode scanner error:", err);

        setError(
          "Unable to access the camera. Check camera permissions and try again.",
        );

        setStatus("Camera unavailable");
      }
    };

    startScanner();

    return () => {
      active = false;
      stopScanner?.();
    };
  }, []);

  return (
    <div className="mt-4 rounded-lg border bg-gray-50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">
          Barcode Scanner
        </h3>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md border px-3 py-1 text-sm hover:bg-gray-100"
        >
          Close
        </button>
      </div>

      <video
        ref={videoRef}
        className="w-full rounded-lg bg-black"
        autoPlay
        muted
        playsInline
      />

      <p className="mt-3 text-sm text-gray-600">
        {error || status}
      </p>
    </div>
  );
}

