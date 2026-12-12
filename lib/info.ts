export const INFO_KEY = 'lab:info';
export const INFO_SCRIPT = `try{document.documentElement.dataset.info=localStorage.getItem('${INFO_KEY}')??'closed'}catch{}`;
