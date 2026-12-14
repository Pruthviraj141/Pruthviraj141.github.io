export function BrandMark() {
  const base = import.meta.env.BASE_URL;

  return <span className="brand-mark" aria-hidden="true">
    <img className="brand-mark-light" src={`${base}pg_logo_light.gif`} alt="" width="192" height="192" decoding="sync" />
    <img className="brand-mark-dark" src={`${base}pg_logo_dark.gif`} alt="" width="192" height="192" decoding="sync" />
  </span>;
}
