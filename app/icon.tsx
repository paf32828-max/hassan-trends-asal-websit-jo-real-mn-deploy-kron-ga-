import { ImageResponse } from 'next/og';

export const size = {
  width: 64,
  height: 64,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#14213D',
          borderRadius: 12,
          border: '2px solid #FCA311',
          color: '#FFFFFF',
          fontSize: 30,
          fontWeight: 700,
          fontFamily: 'Georgia, serif',
        }}
      >
        <span>T</span>
        <span style={{ color: '#FCA311', fontSize: 22, marginLeft: 2 }}>ح</span>
      </div>
    ),
    { ...size }
  );
}
