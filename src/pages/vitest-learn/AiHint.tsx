import { useEffect, useState } from 'react';
import { Button, Card, Space, Tag, Typography } from 'antd';
import { BulbOutlined, RobotOutlined } from '@ant-design/icons';
import { fetchAiHint } from './runner';

const { Paragraph, Text } = Typography;

interface AiHintProps {
  trackKey?: 'vitest' | 'python' | 'java';
  chapterKey: string;
  lessonKey: string;
  code: string;
  output: string;
  running?: boolean;
  onUseSolution?: () => void;
}

/**
 * AI 苏格拉底助教面板。
 * 只把当前代码与失败输出发给服务端；服务端不会读取 hiddenGrader / solution。
 */
export default function AiHint({
  trackKey = 'vitest',
  chapterKey,
  lessonKey,
  code,
  output,
  running,
  onUseSolution,
}: AiHintProps) {
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [hint, setHint] = useState('');
  const [fallback, setFallback] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLevel(1);
    setHint('');
    setFallback(false);
    setError('');
  }, [trackKey, chapterKey, lessonKey]);

  const ask = async () => {
    setLoading(true);
    setError('');
    const nextLevel = hint ? (Math.min(3, level + 1) as 1 | 2 | 3) : 1;
    try {
      const res = await fetchAiHint({ trackKey, chapterKey, lessonKey, code, output, level: nextLevel });
      setLevel(nextLevel);
      setHint(res.hint);
      setFallback(res.fallback);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'AI 助教暂时不可用');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      size="small"
      className="ai-hint-card"
      title={
        <Space size={6}>
          <RobotOutlined />
          <span>AI 助教</span>
        </Space>
      }
      extra={hint ? <Tag color={fallback ? 'default' : 'blue'}>{fallback ? '本地提示' : `第 ${level} 层`}</Tag> : null}
      style={{ marginTop: 12 }}
    >
      {hint ? (
        <Paragraph style={{ marginBottom: 10, whiteSpace: 'pre-wrap' }}>{hint}</Paragraph>
      ) : (
        <Text type="secondary">
          卡住了？让助教先问你一个问题。它不会直接给答案，会按“概念 → 定位 → 最小改法”分三层提示。
        </Text>
      )}
      {error && (
        <Paragraph type="danger" style={{ marginBottom: 10 }}>
          {error}
        </Paragraph>
      )}
      <Space wrap>
        <Button
          size="small"
          type="primary"
          ghost
          icon={<BulbOutlined />}
          loading={loading}
          disabled={running}
          onClick={ask}
        >
          {hint ? (level >= 3 ? '再解释一次' : '再具体一点') : '给我一个提示'}
        </Button>
        {level >= 3 && onUseSolution && (
          <Button size="small" onClick={onUseSolution}>
            查看参考答案
          </Button>
        )}
      </Space>
    </Card>
  );
}
