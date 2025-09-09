export const metadata = { title: "MYMOJI" };

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body style={{ margin:0, fontFamily:'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', background:'#0b0b0e', color:'#e9e9f0' }}>
        {children}
      </body>
    </html>
  );
}
