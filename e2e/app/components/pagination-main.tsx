import { Pagination } from '../../../src/lib/components/Pagination';

import { mountPage } from './mount';

mountPage(<Pagination total={100} pageSize={10} page={3} />);
