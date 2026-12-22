import { Option, Select } from '@/lib';
import { useSiteLocale } from '@/views/i18n';
import { versionInfo } from '@/views/version-info';
import versionsJson from '@/generated/versions.json';

type VersionEntry = { version: string; url: string };

type VersionsManifest = { latest: string; entries: VersionEntry[] };

const manifest = versionsJson;

export default function VersionSwitcher() {
  const { t } = useSiteLocale();
  const current =
    versionInfo.channel === 'dev' || versionInfo.version === 'dev'
      ? 'dev'
      : versionInfo.version;
  const options = manifest.entries.some((entry) => entry.version === current)
    ? manifest.entries
    : [
        { version: current, url: import.meta.env.BASE_URL },
        ...manifest.entries,
      ];

  return (
    <Select
      size='sm'
      aria-label={t.chrome.version}
      value={current}
      onChange={(event) => {
        const entry = options.find(
          (candidate) => candidate.version === event.target.value
        );
        if (entry && entry.version !== current) {
          window.location.assign(entry.url);
        }
      }}
    >
      {options.map((entry) => (
        <Option key={entry.version} value={entry.version}>
          {entry.version}
        </Option>
      ))}
    </Select>
  );
}

export type { VersionEntry, VersionsManifest };
