// style={{ fontSize: '14px', fontFamily: 'Sarabun' }}
export function GoodType({ sizeToken }) {
  const ref = 'https://fonts.googleapis.com/css2?family=Sarabun';
  return <div style={{ fontSize: sizeToken, fontFamily: 'var(--font-sans)' }} data-ref={ref}>ok</div>;
}
