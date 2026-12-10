import { initializeApp } from "firebase-admin/app";

initializeApp();

export { revealContact } from "./reveal";
export { onReportCreated } from "./reports";
export { grantAdmin, revokeAdmin } from "./admin";
