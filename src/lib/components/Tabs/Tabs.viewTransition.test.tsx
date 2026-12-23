import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Tab from './Tab';
import TabList from './TabList';
import TabPanel from './TabPanel';
import Tabs from './Tabs';

function stubStartViewTransition() {
  const spy = vi.fn((update: () => void) => {
    update();
    return {
      ready: Promise.resolve(),
      finished: Promise.resolve(),
    } as unknown as ViewTransition;
  });
  document.startViewTransition = spy;
  return spy;
}

describe('Tabs view transitions', () => {
  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition');
  });

  it('wraps tab switching in startViewTransition and names the active panel', async () => {
    const user = userEvent.setup();
    const spy = stubStartViewTransition();
    render(
      <Tabs viewTransition>
        <TabList>
          <Tab value='one'>One</Tab>
          <Tab value='two'>Two</Tab>
        </TabList>
        <TabPanel value='one'>Panel one</TabPanel>
        <TabPanel value='two'>Panel two</TabPanel>
      </Tabs>
    );

    await user.click(screen.getByRole('tab', { name: 'Two' }));
    expect(spy).toHaveBeenCalledTimes(1);
    const active = screen.getByRole('tabpanel');
    expect(active).toHaveAttribute('id', 'tabpanel-two');
    expect(active.getAttribute('style')).toContain('haze-tab-panel');
  });

  it('switches directly when the engine lacks startViewTransition', async () => {
    const user = userEvent.setup();
    render(
      <Tabs viewTransition>
        <TabList>
          <Tab value='one'>One</Tab>
          <Tab value='two'>Two</Tab>
        </TabList>
        <TabPanel value='one'>Panel one</TabPanel>
        <TabPanel value='two'>Panel two</TabPanel>
      </Tabs>
    );
    await user.click(screen.getByRole('tab', { name: 'Two' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel two');
  });
});
