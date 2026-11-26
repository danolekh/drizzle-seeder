import * as schema from "./schema";
import { generate } from "../src/pg-core";

const stream = generate(schema, {
  tableOrder: ["users"],
}).refine({
  users: {
    count: 10,
    columnOrder: ["email", "name", "image"],
    columns: {
      email: (ctx) => ctx.faker.internet.email(),
      name: (ctx) => {
        ctx.self.
        // return "";
      },
    },
  },
});
