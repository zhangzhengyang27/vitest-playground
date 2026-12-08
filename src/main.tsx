import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import App from './app';
import './designTokens.css';
import './index.css';

const fontFamily =
  "'Inter', 'Segoe UI Variable', 'Segoe UI', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#5e6ad2',
          colorInfo: '#5e6ad2',
          colorSuccess: '#10b981',
          colorWarning: '#d97706',
          colorError: '#e5484d',
          colorInfoBg: '#f7f8f8',
          colorInfoBorder: '#e4e7ec',
          colorInfoText: '#17181a',
          colorText: '#17181a',
          colorTextSecondary: '#4b5058',
          colorTextTertiary: '#6b7280',
          colorTextQuaternary: '#8a8f98',
          colorBorder: '#e4e7ec',
          colorBorderSecondary: '#eef0f2',
          colorBgLayout: '#f7f8f8',
          colorBgContainer: '#ffffff',
          colorBgElevated: '#ffffff',
          colorFillSecondary: '#f3f4f5',
          colorFillTertiary: '#f7f8f8',
          colorFillQuaternary: '#fafbfb',
          borderRadius: 8,
          borderRadiusLG: 12,
          borderRadiusSM: 6,
          borderRadiusXS: 4,
          fontFamily,
          fontSize: 14,
          controlHeight: 36,
          controlHeightLG: 44,
          controlHeightSM: 28,
          lineWidth: 1,
          wireframe: false,
          boxShadow: '0 8px 28px rgba(8, 9, 10, 0.08)',
          boxShadowSecondary: '0 12px 40px rgba(8, 9, 10, 0.1)',
        },
        components: {
          Button: {
            borderRadius: 6,
            borderRadiusLG: 6,
            borderRadiusSM: 6,
            controlHeight: 36,
            controlHeightLG: 44,
            fontWeight: 500,
            primaryShadow: 'none',
            defaultShadow: 'none',
            dangerShadow: 'none',
            paddingInline: 16,
          },
          Card: {
            borderRadiusLG: 12,
            boxShadowTertiary: 'none',
            headerBg: 'transparent',
          },
          Input: {
            borderRadius: 6,
            activeShadow: '0 0 0 3px rgba(94, 106, 210, 0.14)',
            hoverBorderColor: '#b9bec8',
            activeBorderColor: '#5e6ad2',
          },
          Select: {
            borderRadius: 6,
            optionSelectedBg: 'rgba(94, 106, 210, 0.09)',
          },
          Tabs: {
            itemSelectedColor: '#17181a',
            itemColor: '#6b7280',
            itemHoverColor: '#17181a',
            inkBarColor: '#5e6ad2',
            titleFontSize: 13,
          },
          Table: {
            headerBg: '#f7f8f8',
            headerColor: '#6b7280',
            borderColor: '#eef0f2',
            rowHoverBg: '#f7f8f8',
          },
          Tag: {
            defaultBg: '#f3f4f5',
            defaultColor: '#4b5058',
            borderRadiusSM: 9999,
          },
          Progress: {
            defaultColor: '#5e6ad2',
            remainingColor: '#eef0f2',
          },
          Modal: {
            borderRadiusLG: 12,
          },
          Tooltip: {
            colorBgSpotlight: '#191a1b',
            borderRadius: 6,
          },
          Alert: {
            borderRadiusLG: 8,
          },
          Segmented: {
            borderRadius: 6,
            itemSelectedBg: '#ffffff',
            trackBg: '#f1f2f4',
          },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
);

// PWA：仅生产环境注册，避免开发时 SW 缓存干扰热更新
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
