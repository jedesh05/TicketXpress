import './globals.css';
import Script from 'next/script';
export const metadata = { icons: {icon:'/railora-logo.webp'}, title: 'TicketXpress | Train reservations', description: 'Find your train, check running status, and look up your reservation.' };
export default function Layout({ children }) {
  return <html lang="en"><head><link rel="stylesheet" href="/app-hubs.css"/><Script src="/app-hubs.js" strategy="beforeInteractive"/></head><body>{children}</body></html>;
}
