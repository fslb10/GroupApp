type Props = {
  emoji: string;
  color: string;
  size?: "sm" | "md" | "lg";
  title?: string;
};

const SIZES = {
  sm: { w: 1.6, font: 0.85 },
  md: { w: 2.25, font: 1 },
  lg: { w: 3, font: 1.4 },
};

export default function Avatar({ emoji, color, size = "md", title }: Props) {
  const s = SIZES[size];
  return (
    <span
      className="avatar"
      title={title}
      style={{
        background: color,
        color: "#fff",
        width: `${s.w}rem`,
        height: `${s.w}rem`,
        fontSize: `${s.font}rem`,
      }}
    >
      {emoji}
    </span>
  );
}
