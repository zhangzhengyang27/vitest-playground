import { useEffect, useState } from 'react';
import { Alert, Button, Card, Checkbox, Space, Tag, Typography } from 'antd';
import { SafetyCertificateOutlined } from '@ant-design/icons';
import type { ReviewConfig, ReviewResult } from './types';
import { submitReview } from './runner';
import CodeEditor from './CodeEditor';

const { Paragraph, Text } = Typography;

interface ReviewPanelProps {
  chapterKey: string;
  lessonKey: string;
  review: ReviewConfig;
}

/**
 * AI 测试审阅：先读 AI 生成的测试，找出它“看起来对、其实没验证”的问题。
 * 正确答案只在提交后由服务端返回。
 */
export default function ReviewPanel({ chapterKey, lessonKey, review }: ReviewPanelProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelected([]);
    setResult(null);
    setError('');
  }, [chapterKey, lessonKey]);

  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      setResult(await submitReview(chapterKey, lessonKey, selected));
    } catch (e) {
      setError(e instanceof Error ? e.message : '审阅服务暂时不可用');
    } finally {
      setLoading(false);
    }
  };

  const issueLabel = (id: string) => review.issues.find((i) => i.id === id)?.label ?? id;

  return (
    <Card
      size="small"
      style={{ marginTop: 12 }}
      title={
        <Space size={6}>
          <SafetyCertificateOutlined />
          <span>AI 测试审阅</span>
        </Space>
      }
      extra={<Tag>找问题，不是跑测试</Tag>}
    >
      <Paragraph type="secondary" style={{ marginBottom: 10 }}>
        下面这段测试是 AI 写的，能跑绿，但不代表它验证了正确的东西。选出所有真实存在的问题（多选，选错扣分）。
      </Paragraph>
      <div style={{ marginBottom: 12 }}>
        <CodeEditor
          value={review.aiCode}
          fileName="ai-test.spec.ts"
          language="typescript"
          readOnly
          onChange={() => {}}
          onRun={() => {}}
          result={{ status: 'idle', output: '' }}
        />
      </div>
      <Checkbox.Group
        style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
        value={selected}
        onChange={(vals) => setSelected(vals as string[])}
        options={review.issues.map((i) => ({ label: i.label, value: i.id }))}
        disabled={!!result}
      />
      <div style={{ marginTop: 12 }}>
        {!result ? (
          <Button type="primary" ghost loading={loading} disabled={selected.length === 0} onClick={submit}>
            提交审阅
          </Button>
        ) : (
          <Button
            onClick={() => {
              setResult(null);
              setSelected([]);
            }}
          >
            再审一次
          </Button>
        )}
      </div>

      {error && <Alert style={{ marginTop: 10 }} type="error" showIcon title={error} />}

      {result && (
        <Alert
          style={{ marginTop: 12 }}
          type={result.score >= 80 ? 'success' : result.score >= 50 ? 'warning' : 'error'}
          showIcon
          message={`审阅得分 ${result.score} / 100`}
          description={
            <div>
              <div style={{ marginBottom: 6 }}>
                正确问题：
                <Space wrap size={4} style={{ marginLeft: 4 }}>
                  {result.correct.map((id) => (
                    <Tag key={id} color="green">
                      {issueLabel(id)}
                    </Tag>
                  ))}
                </Space>
              </div>
              <Text>{result.explanation}</Text>
            </div>
          }
        />
      )}
    </Card>
  );
}
