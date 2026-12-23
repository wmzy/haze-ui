import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, useState } from 'react';

import Tab from './Tab';
import TabList from './TabList';
import TabPanel from './TabPanel';
import Tabs from './Tabs';

describe('TabPanel — React Activity hidden state', () => {
  it('pauses hidden panel effects while preserving its DOM and state', async () => {
    const user = userEvent.setup();
    const events: string[] = [];

    function Probe() {
      const [value, setValue] = useState('');
      useEffect(() => {
        events.push('effect:mount');
        return () => {
          events.push('effect:cleanup');
        };
      }, []);
      return (
        <input
          aria-label="probe input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      );
    }

    render(
      <Tabs>
        <TabList>
          <Tab value='one'>One</Tab>
          <Tab value='two'>Two</Tab>
        </TabList>
        <TabPanel value='one'>
          <Probe />
        </TabPanel>
        <TabPanel value='two'>Two panel</TabPanel>
      </Tabs>
    );

    await user.click(screen.getByRole('tab', { name: 'One' }));
    const input = screen.getByLabelText('probe input');
    await user.type(input, 'kept');
    expect(events).toEqual(['effect:mount']);

    await user.click(screen.getByRole('tab', { name: 'Two' }));
    await waitFor(() => {
      expect(events).toContain('effect:cleanup');
    });
    expect(screen.getByLabelText('probe input')).toHaveValue('kept');

    await user.click(screen.getByRole('tab', { name: 'One' }));
    await waitFor(() => {
      expect(events.filter((event) => event === 'effect:mount')).toHaveLength(2);
    });
    expect(screen.getByLabelText('probe input')).toHaveValue('kept');
  });
});
