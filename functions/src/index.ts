import { initializeApp } from "firebase-admin/app";

initializeApp();

export { revealContact } from "./reveal";
export { onReportCreated } from "./reports";
export { grantAdmin, revokeAdmin } from "./admin";
export { deleteAccount } from "./account";
export { autoPauseStaleListings } from "./stale";
