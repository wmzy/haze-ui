import { Button } from '../../../src/lib/components/Button';

import { mountPage } from './mount';

mountPage(
  <>
    <Button variant="solid">Solid action</Button>
    <Button variant="outline">Outline action</Button>
    <Button variant="ghost">Ghost action</Button>
    <Button variant="solid" disabled>
      Disabled action
    </Button>
  </>
);
