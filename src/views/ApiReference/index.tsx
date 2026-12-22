
import { Link, useMatched } from '@native-router/react';

import { css } from '@linaria/core';

import { COMPONENT_TOKENS, useTitle } from '@/lib';

import generatedProps from '@/generated/props.json';
import rawContracts from '@/generated/a11y-contracts.json';

import PropsTable from '@/views/ComponentDetail/PropsTable';
import TokensTable from '@/views/ComponentDetail/TokensTable';
import { suggestComponents } from '@/views/ComponentDetail/legacy-routes';
import { codeBlock, intro, page, section } from '@/views/ComponentDetail/styles';
import { COMPONENT_GROUPS } from '@/views/Layout/component-groups';
import { fill, useSiteLocale } from '@/views/i18n';

type A11yContract = {
  component: string;
  roles: string[];
  aria: string[];
  keys: string[];
  testCount: number;
};

const ITEM_BY_ROUTE = new Map(
  COMPONENT_GROUPS.flatMap((group) =>
    group.items.map((item) => [item.route, item] as const)
  )
);

const ENTRY_BY_ROUTE = new Map(
  Object.values(generatedProps.components).map((entry) => [
    entry.routeKey,
    entry,
  ])
);

const CONTRACT_BY_NAME = new Map<string, A11yContract>(
  (rawContracts as { components: A11yContract[] }).components.map((entry) => [
    entry.component,
    entry,
  ])
);

const flatName = (name: string): string =>
  name.toLowerCase().replace(/[^a-z0-9]/g, '');

const keyLabel = (key: string): string => (key === ' ' ? 'Space' : key);

const backLink = css`
  display: inline-block;
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-primary);
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const typeHeading = css`
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-semibold);
  color: var(--haze-color-text);
  margin: var(--haze-space-4) 0 var(--haze-space-2);
`;

const mutedNote = css`
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-muted);
  margin: 0;
`;

const contractList = css`
  margin: 0 0 var(--haze-space-3);
`;

const contractRow = css`
  display: flex;
  align-items: baseline;
  gap: var(--haze-space-3);
  padding: var(--haze-space-2) 0;
  border-bottom: 1px solid var(--haze-color-border);

  &:last-child {
    border-bottom: none;
  }
`;

const contractTerm = css`
  flex: none;
  width: 88px;
  font-size: var(--haze-text-xs);
  font-weight: var(--haze-weight-medium);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--haze-color-text-secondary);
`;

const contractValue = css`
  margin: 0;
  min-width: 0;
`;

const chipRow = css`
  display: flex;
  flex-wrap: wrap;
  gap: var(--haze-space-1);
`;

const chip = css`
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-secondary);
  background: var(--haze-color-bg-subtle);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-sm);
  padding: var(--haze-space-0) var(--haze-space-2);
  white-space: nowrap;
`;

const emptyValue = css`
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
`;

const contractNote = css`
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-secondary);
  margin: 0;

  a {
    color: var(--haze-color-primary);
  }
`;

const notFound = css`
  h1 {
    margin-bottom: var(--haze-space-2);
  }
`;

const suggestionList = css`
  margin: 0 0 var(--haze-space-4);
  padding: 0;
  list-style: none;
`;

const suggestionItem = css`
  & + & {
    margin-top: var(--haze-space-1);
  }
`;

const suggestionLink = css`
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-primary);

  &:hover {
    text-decoration: underline;
  }
`;

function ApiNotFound({ name }: { name: string }) {
  const { t } = useSiteLocale();
  const suggestions = suggestComponents(name);
  return (
    <div className={page}>
      <section className={notFound}>
        <h1>{fill(t.componentDetail.notFoundTitle, { name })}</h1>
        <p className={mutedNote}>
          {suggestions.length > 0
            ? t.componentDetail.notFoundHintSuggestions
            : t.componentDetail.notFoundHintPlain}
        </p>
        {suggestions.length > 0 && (
          <ul className={suggestionList}>
            {suggestions.map((s) => (
              <li key={s.route} className={suggestionItem}>
                <Link className={suggestionLink} to={`/api/${s.route}`}>
                  {s.name} API
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link to='/components'>{t.componentDetail.backToAllComponents}</Link>
      </section>
    </div>
  );
}

function ContractRow({ label, values }: { label: string; values: string[] }) {
  return (
    <div className={contractRow}>
      <dt className={contractTerm}>{label}</dt>
      <dd className={contractValue}>
        {values.length === 0 ? (
          <span className={emptyValue}>—</span>
        ) : (
          <div className={chipRow}>
            {values.map((value) => (
              <code key={value} className={chip}>
                {value}
              </code>
            ))}
          </div>
        )}
      </dd>
    </div>
  );
}

export default function ApiReference() {
  const { params } = useMatched();
  const { t } = useSiteLocale();
  const componentId = params.componentId ?? '';
  const item = ITEM_BY_ROUTE.get(componentId);
  const entry = item ? ENTRY_BY_ROUTE.get(componentId) : undefined;
  const contract = item ? CONTRACT_BY_NAME.get(item.name) : undefined;
  const tokens = item ? COMPONENT_TOKENS[flatName(item.name)] : undefined;

  useTitle(item ? `${item.name} API — Haze UI` : 'API — Haze UI');

  if (!item) return <ApiNotFound name={componentId} />;

  const blurb = t.components[item.name];
  const typeNames = entry
    ? [...Object.keys(entry.propsTypes), ...Object.keys(entry.otherTypes)]
    : [];

  return (
    <div className={page}>
      <Link className={backLink} to={`/components/${item.route}`}>
        ← {item.name} demo
      </Link>
      <h1>{item.name} API</h1>
      {blurb !== undefined && blurb !== '' && (
        <p className={intro}>{blurb}</p>
      )}

      {entry && (
        <div className={section}>
          <h2>Import</h2>
          <pre className={codeBlock}>
            {[
              `import { ${entry.imports.join(', ')} } from 'haze-ui';`,
              `import 'haze-ui/css/tokens.css';`,
              `import 'haze-ui/css/${entry.cssFamily}.css';`,
            ].join('\n')}
          </pre>
        </div>
      )}

      <div className={section}>
        <h2>Props</h2>
        {typeNames.length > 0 ? (
          typeNames.map((typeName) => (
            <div key={typeName}>
              <h3 className={typeHeading}>{typeName}</h3>
              <PropsTable of={typeName} />
            </div>
          ))
        ) : (
          <p className={mutedNote}>
            {item.name} has no entry in the generated props index — see its
            demo page for the API tables.
          </p>
        )}
      </div>

      {tokens !== undefined && tokens.length > 0 && (
        <div className={section}>
          <h2>CSS Variables</h2>
          <TokensTable tokens={tokens} />
        </div>
      )}

      {contract && (
        <div className={section}>
          <h2>Accessibility</h2>
          <dl className={contractList}>
            <ContractRow label='Roles' values={contract.roles} />
            <ContractRow label='ARIA' values={contract.aria} />
            <ContractRow
              label='Keyboard'
              values={contract.keys.map(keyLabel)}
            />
          </dl>
          <p className={contractNote}>
            Enforced by {contract.testCount} tests in {item.name}
            &rsquo;s co-located suite —{' '}
            <Link to='/guides/a11y-contracts'>the contracts page</Link> lists
            every component.
          </p>
        </div>
      )}
    </div>
  );
}
