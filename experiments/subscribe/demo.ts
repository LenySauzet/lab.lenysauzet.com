import { defineDemo } from '@lab/kit';

const field = { role: 'textbox', name: 'Email' };
const send = { role: 'button', name: 'Subscribe' };

export default defineDemo({
  steps: [
    { click: field },
    { type: 'hello' },
    { click: send },
    { wait: 500 },
    { click: field },
    { type: '@example.com' },
    { click: send },
    { wait: 1800 },
    { click: { role: 'button', name: 'Undo' } },
    { wait: 600 },
  ],
});
