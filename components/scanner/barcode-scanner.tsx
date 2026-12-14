
"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";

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

    hasScanned.current = false;

    const hints = new Map();

    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.CODE_128,
      BarcodeFormat.QR_CODE,
    ]);

    hints.set(DecodeHintType.TRY_HARDER, true);

    const reader = new BrowserMultiFormatReader(hints);

    const startScanner = async () => {
      const video = videoRef.current;

      if (!video) return;

      try {
        setError("");
        setStatus("Requesting camera access...");

        const controls = await reader.decodeFromVideoDevice(
          undefined,
          video,
          (result, _decodeError, callbackControls) => {
            if (!active || !result || hasScanned.current) {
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

        // Ensure the video preview actually starts.
        await video.play();

        // Wait until camera frames are available.
        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
          await new Promise<void>((resolve, reject) => {
            const timeout = window.setTimeout(() => {
              cleanup();
              reject(new Error("Camera video did not start."));
            }, 5000);

            const cleanup = () => {
              window.clearTimeout(timeout);
              video.removeEventListener("loadeddata", handleLoaded);
              video.removeEventListener("error", handleError);
            };

            const handleLoaded = () => {
              cleanup();
              resolve();
            };

            const handleError = () => {
              cleanup();
              reject(new Error("Unable to load camera video."));
            };

            video.addEventListener("loadeddata", handleLoaded, {
              once: true,
            });

            video.addEventListener("error", handleError, {
              once: true,
            });

            if (
              video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
            ) {
              cleanup();
              resolve();
            }
          });
        }

        if (!active) return;

        if (video.videoWidth === 0 || video.videoHeight === 0) {
          throw new Error("Camera started without video frames.");
        }

        setStatus("Camera ready. Point at a barcode or QR code.");
      } catch (err) {
        if (!active) return;

        console.error("Barcode scanner initialization failed:", err);

        stopScanner?.();
        video.pause();
        video.srcObject = null;

        setError(
          "Unable to start camera preview. Check camera permissions and try again.",
        );

        setStatus("Camera unavailable");
      }
    };

    startScanner();

    return () => {
      active = false;
      stopScanner?.();

      const video = videoRef.current;

      if (video) {
        video.pause();

        if (video.srcObject instanceof MediaStream) {
          video.srcObject.getTracks().forEach((track) => {
            track.stop();
          });
        }

        video.srcObject = null;
      }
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

      <div className="mx-auto w-full max-w-md overflow-hidden rounded-lg bg-black">
        <video
          ref={videoRef}
          className="h-64 w-full object-cover"
          autoPlay
          muted
          playsInline
        />
      </div>

      <p className="mt-3 text-sm text-gray-600">
        {error || status}
      </p>
    </div>
  );
}
