import { css } from '@linaria/core';
import { createRoot } from 'react-dom/client';

import { BackToTop } from '../../src/lib/components/BackToTop';
import { Descriptions } from '../../src/lib/components/Descriptions';
import { Popover } from '../../src/lib/components/Popover';
import { Tab } from '../../src/lib/components/Tabs';
import { TabList } from '../../src/lib/components/Tabs';
import { TabPanel } from '../../src/lib/components/Tabs';
import { Tabs } from '../../src/lib/components/Tabs';
import { Textarea } from '../../src/lib/components/Textarea';
import { Toolbar } from '../../src/lib/components/Toolbar';
import { ToolbarButton } from '../../src/lib/components/Toolbar';
import { darkTheme, lightTheme } from '../../src/lib/tokens/colors';
import { motion } from '../../src/lib/tokens/motion';
import { typedProperties } from '../../src/lib/tokens/properties';
import { spacing } from '../../src/lib/tokens/spacing';
import { typography } from '../../src/lib/tokens/typography';

const shell = css`
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const descriptionItems = [
  { key: 'name', label: 'Name', children: 'haze-ui' },
  { key: 'version', label: 'Version', children: '1.35' },
  { key: 'license', label: 'License', children: 'MIT' },
  { key: 'span', label: 'Notes', children: 'span two', span: 2 },
];

function App() {
  return (
    <div className={`${shell} ${spacing} ${typography} ${motion} ${typedProperties}`}>
      <section id='theme-light' className={lightTheme}>
        <h2>Light theme</h2>
      </section>
      <section id='theme-dark' className={darkTheme}>
        <h2>Dark theme</h2>
      </section>
      <section id='cq-section' className={lightTheme}>
        <div id='cq-host' style={{ width: 640 }}>
          <Descriptions title='Container descriptions' items={descriptionItems} />
        </div>
        <div id='toolbar-host' style={{ width: 420 }}>
          <Toolbar responsive aria-label='Container toolbar'>
            <ToolbarButton>Bold text</ToolbarButton>
            <ToolbarButton>Italic text</ToolbarButton>
            <ToolbarButton>Underline text</ToolbarButton>
          </Toolbar>
        </div>
      </section>
      <section id='native-fields' className={lightTheme}>
        <Textarea aria-label='Free textarea' placeholder='field sizing' />
        <Textarea aria-label='Fixed rows' rows={3} placeholder='rows' />
      </section>
      <section id='overlay-section' className={lightTheme}>
        <Popover content='Overlay content'>Open overlay</Popover>
      </section>
      <section id='scroll-section' className={lightTheme}>
        <div style={{ height: 900 }} aria-hidden='true' />
        <BackToTop threshold={80} />
      </section>
      <section id='tabs-section' className={lightTheme}>
        <div id='tabs-host' style={{ width: 640 }}>
          <Tabs viewTransition>
            <TabList>
              <Tab value='one'>One</Tab>
              <Tab value='two'>Two</Tab>
            </TabList>
            <TabPanel value='one'>Panel one</TabPanel>
            <TabPanel value='two'>Panel two</TabPanel>
          </Tabs>
        </div>
      </section>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
