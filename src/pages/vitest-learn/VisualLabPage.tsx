/**
 * 视觉回归实验室（Canvas 像素 diff）
 *
 * 不依赖 Playwright / 浏览器容器：在浏览器里画两版 UI，逐像素比较并生成 diff。
 * 这是视觉回归的核心算法演示；真实项目可把 drawCard 换成 Playwright 截图，
 * 再复用同一套“阈值 + diff 图”思路。
 */
import { useEffect, useRef, useState } from 'react';
import { Button, Card, Slider, Space, Statistic, Typography } from 'antd';
import { ExperimentOutlined, PictureOutlined } from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import styles from './welcome.module.css';

const { Paragraph, Text } = Typography;
const W = 360;
const H = 220;

function drawCard(ctx: CanvasRenderingContext2D, variant: 'v1' | 'v2') {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#f3f4f5';
  ctx.fillRect(0, 0, W, H);

  // 卡片
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'var(--line)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(24, 24, W - 48, H - 48, 14);
  ctx.fill();
  ctx.stroke();

  // 标题：v2 改了文案与颜色
  ctx.fillStyle = variant === 'v1' ? '#17181a' : '#5e6ad2';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(variant === 'v1' ? '团队周报' : '团队周报（新版）', 48, 76);

  ctx.fillStyle = '#6b7280';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('本周完成 12 个测试，覆盖率 86%', 48, 106);

  // 按钮：v2 位置右移 10px
  const bx = variant === 'v1' ? 48 : 58;
  ctx.fillStyle = variant === 'v1' ? '#5e6ad2' : '#7170ff';
  ctx.beginPath();
  ctx.roundRect(bx, 140, 110, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('查看详情', bx + 24, 162);
}

export default function VisualLabPage() {
  const [tolerance, setTolerance] = useState(12);
  const [diff, setDiff] = useState(0);
  const [comparing, setComparing] = useState(false);
  const aRef = useRef<HTMLCanvasElement>(null);
  const bRef = useRef<HTMLCanvasElement>(null);
  const diffRef = useRef<HTMLCanvasElement>(null);

  usePageMeta(
    '视觉回归实验室 | StackGym 全栈训练场',
    '在浏览器里演示视觉回归：两版 UI 的 Canvas 像素 diff、阈值与差异高亮。',
  );

  const render = () => {
    const a = aRef.current;
    const b = bRef.current;
    const d = diffRef.current;
    if (!a || !b || !d) return;
    const actx = a.getContext('2d');
    const bctx = b.getContext('2d');
    const dctx = d.getContext('2d');
    if (!actx || !bctx || !dctx) return;
    drawCard(actx, 'v1');
    drawCard(bctx, 'v2');

    const dataA = actx.getImageData(0, 0, W, H);
    const dataB = bctx.getImageData(0, 0, W, H);
    const out = dctx.createImageData(W, H);
    let changed = 0;
    for (let i = 0; i < dataA.data.length; i += 4) {
      const delta =
        Math.abs(dataA.data[i] - dataB.data[i]) +
        Math.abs(dataA.data[i + 1] - dataB.data[i + 1]) +
        Math.abs(dataA.data[i + 2] - dataB.data[i + 2]);
      if (delta > tolerance * 3) {
        changed++;
        out.data[i] = 255;
        out.data[i + 1] = 0;
        out.data[i + 2] = 0;
        out.data[i + 3] = 255;
      } else {
        const gray = 235;
        out.data[i] = gray;
        out.data[i + 1] = gray;
        out.data[i + 2] = gray;
        out.data[i + 3] = 255;
      }
    }
    dctx.putImageData(out, 0, 0);
    setDiff(Math.round((changed / (W * H)) * 10000) / 100);
  };

  useEffect(() => {
    render();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tolerance]);

  return (
    <AppLayout>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h1 className={styles.sectionTitle}>
            <ExperimentOutlined /> 视觉回归实验室
          </h1>
          <span className={styles.sectionHint}>Canvas 像素 diff · 阈值可调</span>
        </div>

        <Paragraph type="secondary">
          视觉回归不是“截图看起来一样”，而是把两版 UI 逐像素比较，超过阈值的像素标红。
          Playwright 的 <Text code>toHaveScreenshot</Text> 做的是同一件事，只是截图来自真实浏览器。
        </Paragraph>

        <Space style={{ marginBottom: 12 }} wrap>
          <Button type="primary" icon={<PictureOutlined />} loading={comparing} onClick={() => { setComparing(true); render(); setComparing(false); }}>
            重新比较
          </Button>
          <span>
            阈值：<Text strong>{tolerance}</Text>
          </span>
          <Slider
            min={0}
            max={80}
            value={tolerance}
            onChange={setTolerance}
            style={{ width: 220 }}
          />
        </Space>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <Card size="small" title="版本 A（基线）">
            <canvas ref={aRef} width={W} height={H} style={{ maxWidth: '100%' }} />
          </Card>
          <Card size="small" title="版本 B（新代码）">
            <canvas ref={bRef} width={W} height={H} style={{ maxWidth: '100%' }} />
          </Card>
          <Card size="small" title="Diff（红色=差异）">
            <canvas ref={diffRef} width={W} height={H} style={{ maxWidth: '100%' }} />
          </Card>
        </div>

        <Card size="small" style={{ marginTop: 16 }}>
          <Space size={32} wrap>
            <Statistic title="差异像素占比" value={diff} suffix="%" precision={2} />
            <div>
              <Text type="secondary">
                阈值越高，越能容忍抗锯齿/字体渲染差异；阈值过低会把噪声当回归。
              </Text>
              <br />
              <Text type="secondary">
                真实项目里还应固定 viewport、字体、主题，并在 CI 中保存基线截图。
              </Text>
            </div>
          </Space>
        </Card>
      </section>
    </AppLayout>
  );
}
