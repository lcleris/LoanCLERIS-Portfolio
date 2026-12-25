import { createCn } from "cn/engine"

import tables from "./tables"

// The tables are compiled from the tokens of styles/app.css. The plain `cn` of the package does
// not know them: it reads `text-lead` as a colour and drops it next to `text-foreground`.
export const cn = createCn(tables)
