import { createServices } from "@nilejs/nile";
import { paymentsService } from "./payments";

export const services = createServices([paymentsService]);
