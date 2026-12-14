"use client"

import { useState, useRef, useEffect } from "react"
import { BrowserMultiFormatReader } from "@zxing/browser"

interface BarcodeScannerProps {
  onScan: (barcode: string) => void
  onCancel: () => void
}

export function BarcodeScanner({ onScan, onCancel }: BarcodeScannerProps) {
  const [scanning, setScanning] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null)

  // Initialize scanner
  useEffect(() => {
    const codeReader = new BrowserMultiFormatReader()
    codeReaderRef.current = codeReader

    let isSubscribed = true

    const startScanner = async () => {
      try {
        const videoInputDevices = await BrowserMultiFormatReader.listVideoInputDevices()

        if (videoInputDevices.length === 0) {
          alert("No camera found on device")
          onCancel()
          return
        }

        // Use the back camera if available, otherwise the first camera
        const backCamera = videoInputDevices.find(device =>
          device.label.toLowerCase().includes("back") ||
          device.label.toLowerCase().includes("environment")
        )
        const selectedDeviceId = backCamera ? backCamera.deviceId : videoInputDevices[0].deviceId

        if (videoRef.current && isSubscribed) {
          await codeReader.decodeFromVideoDevice(
            selectedDeviceId,
            videoRef.current,
            (result, error) => {
              if (result && isSubscribed) {
                const barcode = result.getText().trim()
                if (barcode) {
                  onScan(barcode)
                }
              }
            }
          )
        }
      } catch (err) {
        console.error("Camera access failed:", err)
        if (isSubscribed) {
          alert("Could not access camera. Please check permissions.")
          onCancel()
        }
      }
    }

    startScanner()

    return () => {
      isSubscribed = false
      if (codeReaderRef.current) {
        // Stop decoding
        codeReaderRef.current.reset()
      }
    }
  }, [onScan, onCancel])

  return (
    <div className="scanner-overlay">
      <div className="relative w-full max-w-lg aspect-video bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 border-2 border-soft-green border-dashed pointer-events-none margin-12 rounded-lg flex items-center justify-center">
          <p className="text-white bg-black/60 px-4 py-2 rounded text-sm font-medium">
            Position barcode inside frame
          </p>
        </div>
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
          aria-label="Close scanner"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
