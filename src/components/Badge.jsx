const COLOR_CLASSES = {
  green: 'bg-positive/15 text-positive',
  red: 'bg-negative/15 text-negative',
  orange: 'bg-accent/15 text-accent',
  gray: 'bg-neutral/15 text-neutral',
}

export default function Badge({ color = 'gray', children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${COLOR_CLASSES[color] ?? COLOR_CLASSES.gray}`}
    >
      {children}
    </span>
  )
}
