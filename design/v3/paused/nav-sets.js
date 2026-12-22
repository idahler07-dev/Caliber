let n=0;
const O='var(--brand)';
const cut=(body,holes)=>{const id='mk'+(++n);return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="0" stroke-linecap="round" stroke-linejoin="round">${holes}</g></mask><g mask="url(#${id})">${body}</g>`};
const HOUSE='M10.2 2.7a2.75 2.75 0 0 1 3.6 0l7.05 6.2A3.4 3.4 0 0 1 22 11.45V18.3A3.7 3.7 0 0 1 18.3 22H5.7A3.7 3.7 0 0 1 2 18.3V11.45A3.4 3.4 0 0 1 3.15 8.9Z';
const FOLDER='M2 7.2A3.7 3.7 0 0 1 5.7 3.5h2.9c.9 0 1.75.35 2.4.95l1.1 1.05h6.2A3.7 3.7 0 0 1 22 9.2v7.6a3.7 3.7 0 0 1-3.7 3.7H5.7A3.7 3.7 0 0 1 2 16.8Z';
const eyes=(c)=>`<g fill="${c}"><rect x="7.95" y="9.4" width="2.5" height="5.2" rx="1.25"/><rect x="13.55" y="9.4" width="2.5" height="5.2" rx="1.25"/></g>`;
const DISC='<circle cx="12" cy="12" r="10.25"/>';
const f=s=>`<g fill="currentColor">${s}</g>`, st=(d,w,c='currentColor')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const door='M9 22v-5.8a3 3 0 0 1 6 0V22Z', tick='M8.1 13.4l2.75 2.75 5.1-5.6';
const FLAG='M12.6 1.3h5.1a.7.7 0 0 1 .5 1.2L17 3.6l1.2 1.1a.7.7 0 0 1-.5 1.2h-5.1Z';
const DOL='M14.9 9.1c-.5-1-1.5-1.5-2.9-1.5-1.7 0-2.9.8-2.9 2.1 0 3 6 1.6 6 4.6 0 1.3-1.3 2.1-3.1 2.1-1.5 0-2.6-.6-3.1-1.7M12 5.7v1.6M12 16.7v1.6';
const S1={
 home:[f(cut(`<path d="${HOUSE}"/>`,`<path d="${door}"/>`)),`<path d="${door}" fill="${O}"/>`],
 campus:[f(`<path d="M3.6 12.5H5.4V22H3.6A1.9 1.9 0 0 1 1.7 20.1V14.4A1.9 1.9 0 0 1 3.6 12.5ZM18.6 12.5h1.8a1.9 1.9 0 0 1 1.9 1.9v5.7a1.9 1.9 0 0 1-1.9 1.9H18.6Z"/>`+cut(`<path d="M6.9 11.9a2.2 2.2 0 0 1 .95-1.8l3-2.1a2 2 0 0 1 2.3 0l3 2.1a2.2 2.2 0 0 1 .95 1.8V22H6.9ZM11.1 1.9a.9.9 0 0 1 1.8 0V9h-1.8Z"/>`,`<path d="M10 22v-4a2 2 0 0 1 4 0v4Z"/>`)+`<path d="${FLAG}"/>`),`<path d="${FLAG}" fill="${O}"/>`],
 apply:[f(cut(`<path d="${FOLDER}"/>`,`<path d="${tick}" fill="none" stroke-width="2.6"/>`)),st(tick,2.6,O)],
 sat:[f(cut('<rect x="3.6" y="1.75" width="16.8" height="20.5" rx="4"/>','<circle cx="8.6" cy="7.2" r="1.9"/><circle cx="8.6" cy="12.1" r="1.9"/><circle cx="8.6" cy="17" r="1.9"/><path d="M13 7.2h3.2M13 12.1h3.2M13 17h3.2" stroke-width="2.2"/>')),`<circle cx="8.6" cy="12.1" r="1.9" fill="${O}"/>`],
 cal:[f(DISC)+eyes('#fff'),`<g fill="${O}">${DISC}</g>`+eyes('#1f1e1c')],
 essay:[f(cut('<path d="M4.1 15.5 15.2 4.4a3.1 3.1 0 0 1 4.4 4.4L8.5 19.9a3 3 0 0 1-1.3.75L3.8 21.6A1.1 1.1 0 0 1 2.4 20.2l.95-3.4a3 3 0 0 1 .75-1.3Z"/>','<path d="M13.2 6.4l4.4 4.4" stroke-width="1.5" fill="none"/>')),''],
 money:[f(cut(DISC,`<path d="${DOL}" fill="none" stroke-width="1.9"/>`)),''],
};
const soft=s=>`<g fill="currentColor" opacity=".32">${s}</g>`;
const PENCIL='M9.6 11.2 16.9 3.9a2.9 2.9 0 0 1 4.1 4.1l-7.3 7.3-4.9 1a.6.6 0 0 1-.7-.7Z';
const ROOF='M3 11.2 10.7 4.4a2 2 0 0 1 2.6 0L21 11.2', ENV='M2 11.6c0-1 1-1.6 1.9-1.1L12 15.2l8.1-4.7c.9-.5 1.9.1 1.9 1.1v6.9a3.6 3.6 0 0 1-3.6 3.6H5.6A3.6 3.6 0 0 1 2 18.5Z';
const gate=c=>`<g fill="${c}"><rect x="1.6" y="7" width="5.4" height="15" rx="1.4"/><rect x="17" y="7" width="5.4" height="15" rx="1.4"/><path d="M4.3 2.2 7.2 6H1.4ZM19.7 2.2 22.6 6h-5.8Z" stroke="${c}" stroke-linejoin="round"/></g>`;
const S2={
 home:[soft('<path d="M4.4 9.5h15.2v8.9A3.6 3.6 0 0 1 16 22H8a3.6 3.6 0 0 1-3.6-3.6Z"/>')+st(ROOF,3.2),st(ROOF,3.2,O)],
 campus:[soft('<path d="M2 9.5h20V22h-5.2v-3.2a4.8 4.8 0 0 0-9.6 0V22H2Z"/>')+gate('currentColor'),gate(O)],
 apply:[soft('<rect x="5" y="1.75" width="14" height="14" rx="3"/>')+f(`<path d="${ENV}"/>`)+st('M9 7.6l2.2 2.2L15.2 5.7',2.2),`<path fill="${O}" d="${ENV}"/>`],
 sat:[soft('<circle cx="9" cy="15" r="7.25"/>')+f(`<path d="${PENCIL}"/>`),`<path fill="${O}" d="${PENCIL}"/>`],
 cal:[soft(DISC)+eyes('currentColor'),`<g fill="${O}">${DISC}</g>`+eyes('#1f1e1c')],
 essay:[soft('<rect x="3.5" y="2" width="14" height="20" rx="3.4"/>')+st('M7.5 7.5h6M7.5 12h6M7.5 16.5h3',2.3),''],
 money:[soft(DISC)+st(DOL,2.1),''],
};
const both=(d,det,w=2.4)=>[st(d,w)+st(det,w), `<path d="${d}" fill="${O}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>`+st(det,w,'#fff')];
const S3={
 home:both('M10.6 3.6a2.1 2.1 0 0 1 2.8 0l6.4 5.7a2.8 2.8 0 0 1 .95 2.1v6.8a2.6 2.6 0 0 1-2.6 2.6H5.85a2.6 2.6 0 0 1-2.6-2.6v-6.8a2.8 2.8 0 0 1 .95-2.1Z','M12 20.5v-5.2'),
 campus:[st('M3.2 8.6 12 3.2l8.8 5.4ZM5.6 12v5.6M12 12v5.6M18.4 12v5.6M3.2 20.8h17.6',2.4),`<path d="M3.2 8.6 12 3.2l8.8 5.4Z" fill="${O}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`+st('M5.6 12v5.6M12 12v5.6M18.4 12v5.6M3.2 20.8h17.6',2.4,O)],
 apply:both('M7.4 3.2h9.2a3 3 0 0 1 3 3v11.6a3 3 0 0 1-3 3H7.4a3 3 0 0 1-3-3V6.2a3 3 0 0 1 3-3Z','M8.7 12.4l2.3 2.3 4.3-4.8'),
 sat:both('M7 3.2h10A3.8 3.8 0 0 1 20.8 7v10a3.8 3.8 0 0 1-3.8 3.8H7A3.8 3.8 0 0 1 3.2 17V7A3.8 3.8 0 0 1 7 3.2Z','M8.3 16.4 12 7.4l3.7 9M9.6 13.6h4.8',2.2),
 cal:[`<circle cx="12" cy="12" r="9.05" fill="none" stroke="currentColor" stroke-width="2.4"/>`+eyes('currentColor'),`<g fill="${O}">${DISC}</g>`+eyes('#fff')],
 essay:[st('M4.3 15.9 15.6 4.6a2.7 2.7 0 0 1 3.8 3.8L8.1 19.7l-4.7 1Z',2.4),''],
 money:[`<circle cx="12" cy="12" r="9.05" fill="none" stroke="currentColor" stroke-width="2.4"/>`+st(DOL,2),''],
};
const wrap=(p,on,size=24)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="display:block;overflow:visible">${p[0]}${on?p[1]:''}</svg>`;
module.exports={sets:[S1,S2,S3],wrap};
