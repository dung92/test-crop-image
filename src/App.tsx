import React, { useState, useRef, useCallback } from "react";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  Crop,
  PixelCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Button } from "@mui/material";
import { useDropzone } from "react-dropzone";

function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number
) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: "%",
        width: 50,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

export default function CropImage() {
  const [imgSrc, setImgSrc] = useState<string>("");
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const aspect = 1; // tỉ lệ 1:1 (vuông)

  // Khi upload file (click hoặc drag/drop)
  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.addEventListener("load", () =>
      setImgSrc(reader.result?.toString() || "")
    );
    reader.readAsDataURL(file);
  };

  // Dropzone config
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      handleFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  const onImageLoad = useCallback((img: HTMLImageElement) => {
    imgRef.current = img;
    const { width, height } = img;
    setCrop(centerAspectCrop(width, height, aspect));
  }, []);

  // Hàm crop vẽ lên canvas
  const cropImageNow = () => {
    if (!completedCrop || !imgRef.current || !previewCanvasRef.current) return;

    const image = imgRef.current;
    const canvas = previewCanvasRef.current;
    const crop = completedCrop;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    canvas.width = crop.width;
    canvas.height = crop.height;

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width,
      crop.height
    );
  };

  // Download ảnh từ canvas
  const downloadImage = () => {
    if (!previewCanvasRef.current) return;

    const link = document.createElement("a");
    link.download = "cropped-image.png";
    link.href = previewCanvasRef.current.toDataURL("image/png");
    link.click();
  };

  return (
    <div style={{ textAlign: "center", padding: 20 }}>
      {!imgSrc ? (
        <div
          {...getRootProps()}
          style={{
            border: "2px dashed gray",
            borderRadius: 8,
            padding: "40px",
            cursor: "pointer",
            background: isDragActive ? "#eee" : "#fafafa",
          }}
        >
          <input {...getInputProps()} />
          {isDragActive ? (
            <p>Thả ảnh vào đây...</p>
          ) : (
            <p>Kéo & thả ảnh vào đây, hoặc click để chọn file (PNG/JPG)</p>
          )}
        </div>
      ) : (
        <>
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={aspect}
          >
            <img
              ref={imgRef}
              src={imgSrc}
              alt="Upload"
              onLoad={(e) => onImageLoad(e.currentTarget)}
            />
          </ReactCrop>

          <div
            style={{
              marginTop: 16,
              display: "flex",
              gap: 12,
              justifyContent: "center",
            }}
          >
            <Button variant="contained" color="primary" onClick={cropImageNow}>
              Crop Image
            </Button>
            <Button variant="outlined" color="secondary" onClick={downloadImage}>
              Download Image
            </Button>
          </div>

          <div style={{ marginTop: 16 }}>
            <canvas
              ref={previewCanvasRef}
              style={{
                border: "1px solid black",
                maxWidth: "100%",
                display: completedCrop ? "block" : "none",
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
