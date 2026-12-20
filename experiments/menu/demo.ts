import { defineDemo } from '@lab/kit';

export default defineDemo({
  steps: [
    { click: { role: 'button', name: 'Actions for Moodboard' } },
    { move: { role: 'menuitem', name: 'Share' } },
    { wait: 400 },
    { click: { role: 'menuitem', name: 'Copy link' } },
    { wait: 900 },
    { click: { role: 'button', name: 'Actions for Palette' } },
    { click: { role: 'menuitemcheckbox', name: 'Pin to top' } },
    { wait: 900 },
    { click: { role: 'button', name: 'Actions for Palette' } },
    { click: { role: 'menuitemcheckbox', name: 'Pin to top' } },
    { wait: 700 },
  ],
});
