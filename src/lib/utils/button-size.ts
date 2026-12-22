import { useConfigDefaults } from '../components/ConfigProvider/useConfigDefaults';

type ButtonSize = 'sm' | 'md' | 'lg';

export function useResolvedButtonSize(sizeProp?: ButtonSize): ButtonSize {
  const config = useConfigDefaults('Button');
  return sizeProp ?? config.size ?? 'md';
}
