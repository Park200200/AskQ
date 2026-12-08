interface QRCodeCardProps {
  code: string;
  size?: number;
  className?: string;
}

/**
 * 세션 코드를 기반으로 결정적(Deterministic)인 QR 형태 SVG를 렌더링합니다.
 * 실제 프로덕션에서는 qrcode 라이브러리로 실제 URL을 인코딩할 수 있습니다.
 */
export function QRCodeCard({ code, size = 120, className = '' }: QRCodeCardProps) {
  const grid = 15;
  const seed = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 7);

  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 5 && c < 5;
    const inTopRight = r < 5 && c >= grid - 5;
    const inBottomLeft = r >= grid - 5 && c < 5;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const isFinderFilled = (r: number, c: number) => {
    const localR = r >= grid - 5 ? r - (grid - 5) : r;
    const localC = c >= grid - 5 ? c - (grid - 5) : c;
    if (localR === 0 || localR === 4 || localC === 0 || localC === 4) return true;
    if (localR === 2 && localC === 2) return true;
    return false;
  };

  const cells: { r: number; c: number; filled: boolean }[] = [];
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      let filled = false;
      if (isFinder(r, c)) {
        filled = isFinderFilled(r, c);
      } else {
        const hash = Math.abs(Math.sin(seed + r * 17 + c * 43) * 10000);
        filled = Math.floor(hash) % 2 === 0;
      }
      cells.push({ r, c, filled });
    }
  }

  return (
    <div className={`qr-box ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${grid} ${grid}`}
        shapeRendering="crispEdges"
        aria-label={`세션 코드 ${code} QR 코드`}
      >
        <rect width={grid} height={grid} fill="#ffffff" />
        {cells.map(
          (cell) =>
            cell.filled && (
              <rect
                key={`${cell.r}-${cell.c}`}
                x={cell.c}
                y={cell.r}
                width={1}
                height={1}
                fill="#0f172a"
              />
            )
        )}
      </svg>
    </div>
  );
}
