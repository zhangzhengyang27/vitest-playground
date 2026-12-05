import { useEffect, useState } from 'react';
import { Alert, Button, Card, List, Progress, Space, Tag, Typography } from 'antd';
import { ExperimentOutlined } from '@ant-design/icons';
import type { MutationConfig, MutationResult } from './types';
import { runMutation } from './runner';

const { Text } = Typography;

interface MutationPanelProps {
  chapterKey: string;
  lessonKey: string;
  code: string;
  mutation: MutationConfig;
  running?: boolean;
}

/**
 * 变异测试实验室：测试全绿只是起点；这里检查测试能不能“发现代码被改坏”。
 */
export default function MutationPanel({ chapterKey, lessonKey, code, mutation, running }: MutationPanelProps) {
  const [result, setResult] = useState<MutationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setResult(null);
    setError('');
  }, [chapterKey, lessonKey]);

  const start = async () => {
    setLoading(true);
    setError('');
    try {
      setResult(await runMutation(chapterKey, lessonKey, code));
    } catch (e) {
      setError(e instanceof Error ? e.message : '变异测试失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      size="small"
      style={{ marginTop: 12 }}
      title={
        <Space size={6}>
          <ExperimentOutlined />
          <span>变异测试实验室</span>
        </Space>
      }
      extra={<Tag>阈值 {mutation.threshold}%</Tag>}
    >
      <Text type="secondary">
        服务端会故意把被测代码改坏 {mutation.maxMutants ?? 6} 次，用你的测试跑一遍。测试失败=杀死变异体；
        仍然通过=测试有盲区。得分只看你的测试，隐藏测试不参与。
      </Text>
      <div style={{ marginTop: 10 }}>
        <Button
          type="primary"
          ghost
          icon={<ExperimentOutlined />}
          loading={loading}
          disabled={running}
          onClick={start}
        >
          {result ? '重新运行变异测试' : '运行变异测试'}
        </Button>
      </div>

      {error && <Alert style={{ marginTop: 10 }} type="error" showIcon title={error} />}

      {result && !result.baselinePassed && (
        <Alert
          style={{ marginTop: 10 }}
          type="warning"
          showIcon
          message="基线测试未通过"
          description="先让「运行测试」全绿，再来看变异得分。"
        />
      )}

      {result?.baselinePassed && (
        <div style={{ marginTop: 14 }}>
          <Space align="center" size={16} wrap>
            <Progress
              type="circle"
              size={72}
              percent={result.score}
              status={result.success ? 'success' : 'exception'}
            />
            <div>
              <div>
                <Text strong>杀死 {result.killed}</Text> / {result.total} 个变异体
              </div>
              <Text type="secondary">
                {result.score >= mutation.threshold
                  ? '达到阈值：你的测试能发现大部分典型改坏。'
                  : `还差 ${mutation.threshold - result.score} 分：补上针对边界/分支的断言。`}
              </Text>
            </div>
          </Space>
          <List
            size="small"
            style={{ marginTop: 10 }}
            dataSource={result.mutants}
            renderItem={(m) => (
              <List.Item>
                <Space>
                  <Tag color={m.status === 'killed' ? 'green' : 'red'}>
                    {m.status === 'killed' ? '杀死' : '存活'}
                  </Tag>
                  <span>{m.description}</span>
                </Space>
              </List.Item>
            )}
          />
        </div>
      )}
    </Card>
  );
}
