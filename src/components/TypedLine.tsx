import { useEffect, useState } from "react";

interface Props {
  text: string;
  speed?: number;
  className?: string;
  style?: React.CSSProperties;
  onDone?: () => void;
}

export default function TypedLine({ text, speed = 28, className, style, onDone }: Props) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    setShown(0);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= text.length) {
        clearInterval(id);
        onDone?.();
      }
    }, speed);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span className={className} style={style}>
      {text.slice(0, shown)}
      {shown < text.length && (
        <span
          className="inline-block w-1.5 h-3 ml-0.5 align-middle animate-caret"
          style={{ background: "hsl(var(--terminal))" }}
        />
      )}
    </span>
  );
}
