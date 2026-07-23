import icons from './icon-data.js';

// The screens refer to icons by their Lucide kebab names ("file-image"), but
// icon-data.js is keyed PascalCase ("FileImage"). Normalize so both work.
function resolve(name) {
  if (!name) return null;
  if (icons[name]) return icons[name];
  const pascal = String(name)
    .split(/[-_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  return icons[pascal] ?? null;
}

export function Icon({ name, size, ...rest }) {
  const d = resolve(name);
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={d.viewBox}
      fill="none"
      // body strings are emitter-controlled <path> markup — geometry,
      // numeric fills and transforms only; no .fig-authored text reaches them.
      dangerouslySetInnerHTML={{ __html: d.body }}
      {...rest}
    />
  );
}
export default Icon;
