import { DM_Sans, Anton } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
});

export const metadata = {
  title: "Wisconsin Voting Assistant",
  description:
    "AI-powered voting information for Wisconsin residents. Get answers about registration, ID requirements, absentee voting, and more.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${anton.variable}`}>
      <body>{children}</body>
    </html>
  );
}
