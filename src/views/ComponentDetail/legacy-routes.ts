
import { ALIASES, COMPONENT_GROUPS } from '../Layout/component-groups';
import { filterComponents } from '../Layout/search-score';

const ITEMS = COMPONENT_GROUPS.flatMap((group) => group.items);
const ITEM_BY_ROUTE = new Map(ITEMS.map((item) => [item.route, item]));

export const LEGACY_REDIRECTS: Readonly<Record<string, string>> =
  Object.fromEntries(
    ITEMS.filter((item) => item.route.includes('-')).map((item) => [
      item.route.replaceAll('-', ''),
      item.route,
    ])
  );

const ALIASES_BY_ROUTE: Record<string, string[]> = Object.fromEntries(
  ITEMS.map((item) => [item.route, ALIASES[item.route] ?? []])
);

export function suggestComponents(
  name: string,
  limit = 3
): { name: string; route: string }[] {
  return filterComponents(
    ITEMS.map((item) => item.route),
    name,
    ALIASES_BY_ROUTE
  )
    .slice(0, limit)
    .map((match) => ITEM_BY_ROUTE.get(match.name))
    .filter((item) => item !== undefined)
    .map((item) => ({ name: item.name, route: item.route }));
}
