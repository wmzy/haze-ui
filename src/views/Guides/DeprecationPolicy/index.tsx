import { page } from '@/views/ComponentDetail/styles';
import { GuideDocView, useGuideDoc } from '@/views/Guides/guide-content';


export default function DeprecationPolicyGuide() {
  const doc = useGuideDoc('deprecationPolicy');

  return (
    <div className={page}>
      <h1>{doc.title}</h1>
      <GuideDocView doc={doc} />
    </div>
  );
}
