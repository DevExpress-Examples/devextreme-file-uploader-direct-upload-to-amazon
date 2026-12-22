import {
  describe, it, expect, vi,
} from 'vitest';

import { flushPromises, mount } from '@vue/test-utils';
import Content from '../HomeContent.vue';

describe('Content', () => {
  it('renders properly', async() => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    const wrapper = mount(Content, { props: { text: 'count' } });
    await flushPromises();
    expect(wrapper.find('.dx-fileuploader').exists()).toBe(true);
  });
});
