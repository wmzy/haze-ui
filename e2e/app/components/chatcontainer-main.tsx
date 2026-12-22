import { ChatContainer } from '../../../src/lib/components/ChatContainer';
import { ChatMessage } from '../../../src/lib/components/ChatMessage';

import { mountPage } from './mount';

mountPage(
  <ChatContainer>
    <ChatMessage role="assistant" avatar="A" name="Haze" timestamp="12:01">
      How can I help you today?
    </ChatMessage>
    <ChatMessage role="user" avatar="Y" name="You" timestamp="12:02">
      Please summarize the RTL migration so far.
    </ChatMessage>
  </ChatContainer>
);
