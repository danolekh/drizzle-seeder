import { PgGenerator } from "../src/v2/pg-core/generate";
import * as schema from "./schema";

const generator = new PgGenerator(schema, { tableOrder: ["users"] });
