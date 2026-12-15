import { defineDemo } from '@lab/kit';

const field = { role: 'textbox', name: 'One-time code' };

export default defineDemo({
  steps: [
    { click: field },
    { type: '1234' },
    { wait: 1600 },
    { click: field },
    { type: '4821' },
    { wait: 1900 },
    { click: { role: 'button', name: 'Start over' } },
    { wait: 600 },
  ],
});
