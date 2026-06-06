import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata = {
  title: "毛茸茸宠物洗护店",
  description: "宠物洗护、修剪与护理预约页面"
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
