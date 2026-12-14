import { useMemo } from "react";
import { generateQrMatrix, qrMatrixToPath } from "../../lib/qr";

interface QrCodeSvgProps {
  url: string;
  size?: number;
  color?: string;
  label?: string;
}

export function QrCodeSvg({
  url,
  size = 56,
  color = "#111827",
  label = "Portföy QR kodu",
}: QrCodeSvgProps) {
  const { dim, d } = useMemo(() => {
    const matrix = generateQrMatrix(url);
    return {
      dim: matrix.length,
      d: qrMatrixToPath(matrix),
    };
  }, [url]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`-2 -2 ${dim + 4} ${dim + 4}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="block shrink-0"
    >
      <rect x={-2} y={-2} width={dim + 4} height={dim + 4} fill="#ffffff" />
      <path d={d} fill={color} />
    </svg>
  );
}
