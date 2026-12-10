// Празнична сезона – сменете ги датумите или избришете ги и сè празнично исчезнува само.
// Последен ден за нарачка за да стигне пред Нова година (достава 3–5 работни дена).
export const ORDER_BY = new Date("2026-12-24T23:59:59+01:00");
// До кога да се гледаат празничните текстови/честитки на почетната.
export const HOLIDAY_END = new Date("2027-01-07T23:59:59+01:00");

export const isHoliday = () => Date.now() < HOLIDAY_END.getTime();
export const beforeOrderBy = () => Date.now() < ORDER_BY.getTime();
